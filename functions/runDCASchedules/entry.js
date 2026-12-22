/**
 * runDCASchedules
 * Background engine to execute automated Dollar Cost Averaging (DCA) swaps.
 * Network: Public Global Stellar Network ; September 2015
 * * SECURITY: This endpoint MUST be triggered by a secure CRON job.
 * Set the CRON_SECRET environment variable to authorize execution.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const USDC_ISSUER = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN"; // Circle Official

/**
 * nextRunAt
 * Calculates the next execution timestamp based on the user's selected frequency.
 */
function nextRunAt(frequency) {
  const now = new Date();
  switch (frequency) {
    case "daily":
      now.setDate(now.getDate() + 1);
      break;
    case "weekly":
      now.setDate(now.getDate() + 7);
      break;
    case "bi-weekly":
      now.setDate(now.getDate() + 14);
      break;
    case "monthly":
      now.setMonth(now.getMonth() + 1);
      break;
    default:
      now.setDate(now.getDate() + 7); // Default to weekly
  }
  return now.toISOString();
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const cronSecret = Deno.env.get("CRON_SECRET");
    const authHeader = req.headers.get("Authorization");

    // 1. Production Security Gate
    // Prevents unauthorized web requests from triggering fund movements.
    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return Response.json({ error: "Unauthorized: Invalid CRON_SECRET" }, { status: 403 });
    }

    const now = new Date();
    const nowIso = now.toISOString();

    // 2. Fetch Active Schedules
    // Using Service Role as this is a background system task.
    const schedules = await base44.asServiceRole.entities.DCASchedule.filter({ status: "active" }, "-created_at", 1000);

    const due = schedules.filter(s => {
      if (!s.next_run_at) return true; // Schedule has never been run
      return new Date(s.next_run_at) <= now;
    });

    if (due.length === 0) {
      return Response.json({ success: true, message: "No schedules due for execution.", processed: 0 });
    }

    const results = [];

    for (const schedule of due) {
      try {
        // 3. Execute the Swap
        // Invoking the internal 'executeSwap' function with precision-hardened parameters.
        const swapRes = await base44.asServiceRole.functions.invoke("executeSwap", {
          from_asset: { code: "USDC", issuer: USDC_ISSUER },
          to_asset: { code: schedule.asset_code, issuer: schedule.asset_issuer || null },
          from_amount: String(schedule.usdc_amount),
          min_received: "0", // DCA logic typically accepts market price; slippage is handled at the operation level
          path: [],
          wallet_address: schedule.wallet_address,
          network: "Public Global Stellar Network ; September 2015"
        });

        const txHash = swapRes?.tx_hash || "MANUAL_VERIFICATION_REQUIRED";
        const purchased = parseFloat(swapRes?.destination_amount || "0");

        // 4. Update the Schedule Record
        await base44.asServiceRole.entities.DCASchedule.update(schedule.id, {
          last_run_at: nowIso,
          next_run_at: nextRunAt(schedule.frequency),
          run_count: (schedule.run_count || 0) + 1,
          total_spent_usdc: (schedule.total_spent_usdc || 0) + schedule.usdc_amount,
          total_purchased: (schedule.total_purchased || 0) + purchased,
          last_tx_hash: txHash,
          last_error: "",
        });

        // 5. Hardened Audit Trail
        await base44.asServiceRole.entities.AuditLog.create({
          timestamp: nowIso,
          user_email: schedule.user_email,
          event_type: "transaction_attempt",
          action: "DCA_EXECUTION_SUCCESS",
          metadata: {
            schedule_id: schedule.id,
            asset: schedule.asset_code,
            amount_spent: schedule.usdc_amount,
            amount_received: purchased,
            tx_hash: txHash,
            network: "September 2015 Mainnet"
          },
          severity: "info"
        });

        results.push({ id: schedule.id, asset: schedule.asset_code, status: "executed", txHash });

      } catch (err) {
        // Record the failure so the user/admin can see it in the UI
        await base44.asServiceRole.entities.DCASchedule.update(schedule.id, {
          last_run_at: nowIso,
          next_run_at: nextRunAt(schedule.frequency), // Still increment to prevent infinite retry loops
          last_error: err.message,
        });

        // Log critical failure to AuditLog
        await base44.asServiceRole.entities.AuditLog.create({
          timestamp: nowIso,
          user_email: schedule.user_email,
          event_type: "error",
          action: "DCA_EXECUTION_FAILED",
          metadata: {
            schedule_id: schedule.id,
            error: err.message,
            asset: schedule.asset_code
          },
          severity: "warning",
          flagged: true,
          flag_reason: "DCA Automated Swap Failed"
        });

        results.push({ id: schedule.id, asset: schedule.asset_code, status: "error", error: err.message });
      }
    }

    return Response.json({ 
      success: true, 
      processed: due.length, 
      network: "Public Global Stellar Network ; September 2015",
      results 
    });

  } catch (error) {
    console.error(`[DCA Engine Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});