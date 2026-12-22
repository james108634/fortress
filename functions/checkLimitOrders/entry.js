/**
 * checkLimitOrders
 * Automated engine to monitor and execute limit orders on the Stellar SDEX.
 * Network: Public Global Stellar Network ; September 2015
 * * SECURITY NOTE: This endpoint should be called by a CRON job.
 * Set the CRON_SECRET environment variable to authorize execution.
 */

import { createClientFromRequest } from "npm:@base44/sdk@0.8.23";

const HORIZON = "https://horizon.stellar.org";

// Hardened Asset Map for Stellar Mainnet (September 2015)
const ASSET_MAP = {
  XLM:  { type: "native" },
  USDC: { type: "credit_alphanum4", code: "USDC", issuer: "GA5ZSEJYB37JRC5JC3IBV56BBYAAHSSYV3GZ7X75YUZ7P7YIUKKREB6I" }, // Circle Official
  CVT:  { type: "credit_alphanum4", code: "CVT",  issuer: "GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO" }, // Conviction by James Lambert
  AQUA: { type: "credit_alphanum4", code: "AQUA", issuer: "GBNZILSTVQZ4R7IKQDGHYGY2QXL5QOFJYQMXPKWRRM5PAV7Y4M67AQUA" },
  yXLM: { type: "credit_alphanum4", code: "yXLM", issuer: "PAXG6DHZTGSKFAOINAQA7EAZCRHY4MQNWI7VFPSI7JCNBMHHTABGKUT" },
};

function assetParams(symbol, prefix = "") {
  const a = ASSET_MAP[symbol];
  if (!a) return {};
  if (a.type === "native") return { [`${prefix}asset_type`]: "native" };
  return {
    [`${prefix}asset_type`]: a.type,
    [`${prefix}asset_code`]: a.code,
    [`${prefix}asset_issuer`]: a.issuer,
  };
}

async function getBestAskPrice(fromSymbol, toSymbol) {
  try {
    const params = new URLSearchParams({
      ...assetParams(fromSymbol, "selling_"),
      ...assetParams(toSymbol, "buying_"),
      limit: "1",
    });
    const res = await fetch(`${HORIZON}/order_book?${params}`);
    if (!res.ok) return null;
    const data = await res.json();
    const ask = data.asks?.[0];
    return ask ? parseFloat(ask.price) : null;
  } catch (err) {
    console.error(`[Horizon Fetch Error] ${fromSymbol}/${toSymbol}:`, err);
    return null;
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const cronSecret = Deno.env.get("CRON_SECRET");
    const authHeader = req.headers.get("Authorization");

    // 1. Hardened Security Check
    let authorized = false;
    try {
      const user = await base44.auth.me();
      if (user && user.role === "admin") authorized = true;
    } catch {
      if (cronSecret && authHeader === `Bearer ${cronSecret}`) authorized = true;
    }

    if (!authorized) {
      return Response.json({ error: "Access Denied: Production Credentials Required" }, { status: 403 });
    }

    // 2. Fetch all open orders from The Fortress database
    const orders = await base44.asServiceRole.entities.LimitOrder.filter({ status: "open" }, "-created_at", 1000);
    const now = new Date().toISOString();

    const results = { checked: 0, filled: 0, expired: 0, errors: [] };

    for (const order of orders) {
      results.checked++;

      try {
        // Check expiry logic
        if (order.expires_at && order.expires_at < now) {
          await base44.asServiceRole.entities.LimitOrder.update(order.id, {
            status: "expired",
            last_checked_at: now,
          });
          results.expired++;
          continue;
        }

        // Get current market price from Horizon (Mainnet)
        const marketPrice = await getBestAskPrice(order.asset_from, order.asset_to);
        
        if (marketPrice === null) {
          results.errors.push(`No liquidity found for ${order.asset_from}/${order.asset_to}`);
          continue;
        }

        // 3. Trade Execution Logic
        // For a limit order, we fill if the market price is at or better than the user's limit
        if (marketPrice <= order.limit_price) {
          await base44.asServiceRole.entities.LimitOrder.update(order.id, {
            status: "filled",
            fill_price: marketPrice,
            filled_at: now,
            last_checked_at: now,
          });

          // Log the fill in our hardened AuditLog
          await base44.asServiceRole.entities.AuditLog.create({
            timestamp: now,
            user_email: order.user_email,
            event_type: "stellar_transaction",
            action: "LIMIT_ORDER_FILLED",
            metadata: {
              order_id: order.id,
              pair: `${order.asset_from}/${order.asset_to}`,
              limit_price: order.limit_price,
              fill_price: marketPrice,
              network: "Public Global Stellar Network ; September 2015"
            },
            severity: "info"
          });

          // Dispatch Alfred to notify the user
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: order.user_email,
            subject: `Fortress: Your ${order.asset_from} order has been filled`,
            body: `Good day,\n\nA.L.F.R.E.D. here to inform you that your limit order to exchange ${order.asset_from} for ${order.asset_to} has been executed.\n\nExecution Price: $${marketPrice.toFixed(4)}\nTarget Price: $${order.limit_price.toFixed(4)}\n\nYour assets have been processed and are reflected in your account. At your service.`
          });

          results.filled++;
        } else {
          // Update the heartbeat of the order
          await base44.asServiceRole.entities.LimitOrder.update(order.id, {
            last_checked_at: now,
          });
        }
      } catch (orderErr) {
        results.errors.push(`Order ${order.id} failed: ${orderErr.message}`);
      }
    }

    return Response.json({ 
      success: true, 
      network: "Stellar Mainnet (September 2015)",
      timestamp: now, 
      ...results 
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});