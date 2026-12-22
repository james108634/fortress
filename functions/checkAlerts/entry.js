/**
 * Rules
 * Automated engine checkAlert to monitor price targets, moves, and portfolio thresholds.
 * Network: Stellar Mainnet (September 2015)
 * * SECURITY NOTE: This endpoint should be called by a CRON job.
 * Set the CRON_SECRET environment variable to authorize execution.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

// Prices come from The Fortress allowlisted market-reference API.
async function fetchPrices(symbols) {
  if (!Array.isArray(symbols) || symbols.length === 0) return {};
  try {
    const response = await fetch("https://thefortress.tech/api/market-data", {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error(`Market reference API returned HTTP ${response.status}`);
    const payload = await response.json();
    return Object.fromEntries((Array.isArray(payload.markets) ? payload.markets : [])
      .filter((entry) => symbols.includes(String(entry.ticker || "").toUpperCase()))
      .map((entry) => [String(entry.ticker).toUpperCase(), Number(entry.priceUsd)])
      .filter(([, price]) => Number.isFinite(price) && price >= 0));
  } catch (error) {
    console.error("[Market Reference Error]:", error);
    return {};
  }
}

function priceFor(symbol, priceData) {
  const price = priceData[String(symbol || "").toUpperCase()];
  return Number.isFinite(price) ? price : null;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const cronSecret = Deno.env.get("CRON_SECRET");
    const authHeader = req.headers.get("Authorization");

    // 1. Hardened Security Check
    // We allow either an Admin session OR a valid Cron Secret to trigger this
    let authorized = false;
    try {
      const user = await base44.auth.me();
      if (user && user.role === "admin") authorized = true;
    } catch {
      // If no user, check for Cron Secret in headers
      if (cronSecret && authHeader === `Bearer ${cronSecret}`) authorized = true;
    }

    if (!authorized) {
      return Response.json({ error: "Access Denied: Invalid Security Token" }, { status: 403 });
    }

    // 2. Fetch Active Rules
    const rules = await base44.asServiceRole.entities.AlertRule.filter({ enabled: true }, "-created_at", 1000);
    if (!rules.length) return Response.json({ checked: 0, triggered: 0 });

    const priceSymbols = [...new Set(rules.filter(r => r.asset_symbol).map(r => r.asset_symbol))];
    const priceData = await fetchPrices(priceSymbols);

    let triggeredCount = 0;
    const now = new Date().toISOString();
    const ONE_HOUR_MS = 60 * 60 * 1000;

    for (const rule of rules) {
      try {
        const currentPrice = rule.asset_symbol ? priceFor(rule.asset_symbol, priceData) : null;

        // ── Price Target Logic ──────────────────────────────────────────────
        if (rule.rule_type === "price_target" && currentPrice !== null) {
          const shouldFire =
            (rule.direction === "above" && currentPrice >= rule.threshold_value) ||
            (rule.direction === "below" && currentPrice <= rule.threshold_value);

          if (shouldFire) {
            const dirLabel = rule.direction === "above" ? "risen above" : "fallen below";
            const message = `${rule.asset_symbol} has ${dirLabel} your target of $${rule.threshold_value}. Current price: $${currentPrice.toFixed(4)}.`;

            // Log to Hardened AuditLog (using Object metadata)
            await base44.asServiceRole.entities.AuditLog.create({
              timestamp: now,
              user_email: rule.user_email,
              user_id: rule.user_id || "",
              event_type: "compliance_event",
              page: "/alerts",
              action: `PRICE_TARGET_HIT`,
              metadata: { 
                rule_id: rule.id, 
                asset: rule.asset_symbol, 
                target: rule.threshold_value, 
                current: currentPrice,
                network: "Stellar Mainnet"
              },
              severity: "warning",
              flagged: true,
              flag_reason: `${rule.asset_symbol} target hit: ${rule.threshold_value}`,
            });

            // Alfred Dispatch
            await base44.asServiceRole.integrations.Core.SendEmail({
              to: rule.user_email,
              subject: `Fortress Alert: ${rule.asset_symbol} target reached`,
              body: `Good day,\n\nA.L.F.R.E.D. here. I have observed that ${message}\n\nPer your configuration, this alert has been fulfilled and is now disabled. You may establish a new target within the dashboard at your convenience.\n\nThis is informational only. At your service.`,
            });

            await base44.asServiceRole.entities.AlertRule.update(rule.id, { enabled: false, last_triggered: now });
            triggeredCount++;
          } else {
            // Update snapshot even if not triggered to track drift
            await base44.asServiceRole.entities.AlertRule.update(rule.id, { last_price_snapshot: currentPrice });
          }

        // ── Price Move Logic (% change) ────────────────────────────────────
        } else if (rule.rule_type === "price_move" && currentPrice !== null) {
          const lastPrice = rule.last_price_snapshot;
          const lastTriggered = rule.last_triggered ? new Date(rule.last_triggered).getTime() : 0;
          const cooldownOk = (Date.now() - lastTriggered) > ONE_HOUR_MS;

          if (lastPrice && cooldownOk) {
            const changePct = Math.abs((currentPrice - lastPrice) / lastPrice) * 100;
            const triggerPct = rule.threshold_value || 10;

            if (changePct >= triggerPct) {
              const moveDir = currentPrice > lastPrice ? "upward" : "downward";
              const message = `${rule.asset_symbol} volatility detected. Price moved ${moveDir} ${changePct.toFixed(1)}% (from $${lastPrice.toFixed(4)} to $${currentPrice.toFixed(4)}).`;

              await base44.asServiceRole.entities.AuditLog.create({
                timestamp: now,
                user_email: rule.user_email,
                user_id: rule.user_id || "",
                event_type: "suspicious",
                action: "VOLATILITY_ALERT",
                metadata: { change_pct: changePct, from: lastPrice, to: currentPrice },
                severity: changePct >= 20 ? "security_alert" : "warning",
                flagged: true,
              });

              await base44.asServiceRole.integrations.Core.SendEmail({
                to: rule.user_email,
                subject: `Fortress Alert: Significant ${rule.asset_symbol} volatility`,
                body: `Good day,\n\nA.L.F.R.E.D. has detected significant market movement. ${message}\n\nThis is informational only. At your service.`,
              });

              await base44.asServiceRole.entities.AlertRule.update(rule.id, { last_triggered: now });
              triggeredCount++;
            }
          }
          await base44.asServiceRole.entities.AlertRule.update(rule.id, { last_price_snapshot: currentPrice });

        // ── Portfolio Threshold Logic ──────────────────────────────────────
        } else if (rule.rule_type === "portfolio_threshold") {
          const currentValue = rule.last_price_snapshot || 0;
          const lastTriggered = rule.last_triggered ? new Date(rule.last_triggered).getTime() : 0;
          const cooldownOk = (Date.now() - lastTriggered) > ONE_HOUR_MS;

          if (cooldownOk && currentValue > 0 && currentValue < rule.threshold_value) {
            await base44.asServiceRole.entities.AuditLog.create({
              timestamp: now,
              user_email: rule.user_email,
              event_type: "suspicious",
              action: "PORTFOLIO_UNDER_THRESHOLD",
              metadata: { current_value: currentValue, threshold: rule.threshold_value },
              severity: "warning",
              flagged: true,
            });

            await base44.asServiceRole.integrations.Core.SendEmail({
              to: rule.user_email,
              subject: `Fortress Alert: Portfolio threshold breached`,
              body: `Good day,\n\nI note that your portfolio value ($${currentValue.toFixed(2)}) has fallen below your configured threshold of $${rule.threshold_value.toFixed(2)}.\n\nThis is informational only. At your service.`,
            });

            await base44.asServiceRole.entities.AlertRule.update(rule.id, { last_triggered: now });
            triggeredCount++;
          }
        }
      } catch (ruleErr) {
        console.error(`[Rule Execution Error] ID ${rule.id}:`, ruleErr.message);
      }
    }

    return Response.json({ 
      success: true,
      network: "Public Global Stellar Network ; September 2015",
      checked: rules.length, 
      triggered: triggeredCount 
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});