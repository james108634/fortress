/**
 * getAuditSummary
 * Admin-only endpoint to retrieve and analyze platform activity logs.
 * Network: Public Global Stellar Network ; September 2015
 * * Provides filtered log retrieval and high-level security statistics
 * for The Fortress monitoring dashboard.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // 1. Hardened Security: Strict Admin Check
    if (!user || user.role !== 'admin') {
      // Log the unauthorized attempt for security tracking
      await base44.asServiceRole.entities.AuditLog.create({
        timestamp: new Date().toISOString(),
        user_email: (user && user.email) ? user.email : "anonymous",
        event_type: "suspicious",
        action: "UNAUTHORIZED_ADMIN_ACCESS_ATTEMPT",
        metadata: { path: "/getAuditSummary", method: "POST" },
        severity: "critical",
        flagged: true,
        flag_reason: "Non-admin attempted to access audit logs."
      });
      
      return Response.json({ error: 'Forbidden: Admin credentials required.' }, { status: 403 });
    }

    const body = await req.json();
    
    // Safely unpack variables to avoid GoDaddy ES6 destructuring complaints
    const filter_flagged = body.filter_flagged;
    const filter_severity = body.filter_severity;
    const filter_email = body.filter_email;
    const limit = body.limit !== undefined ? body.limit : 100;

    // 2. Schema Alignment: Using 'timestamp' as defined in our hardened AuditLog object
    const query = {};
    if (filter_flagged === true) {
      query.flagged = true;
    }
    if (filter_severity) {
      query.severity = filter_severity;
    }
    if (filter_email) {
      query.user_email = filter_email;
    }

    // Fetch primary logs for the dashboard view
    const logs = await base44.asServiceRole.entities.AuditLog.filter(query, '-timestamp', Math.min(limit, 1000));

    // 3. Optimized Stats Calculation
    // Instead of fetching all logs, we fetch a relevant sample for summary data
    const summarySample = await base44.asServiceRole.entities.AuditLog.filter(
      { flagged: true }, 
      '-timestamp', 
      500
    );

    const criticalCount = summarySample.filter(function(l) {
      return l.severity === 'critical' || l.severity === 'security_alert';
    }).length;
    
    const warningCount = summarySample.filter(function(l) {
      return l.severity === 'warning';
    }).length;

    return Response.json({
      success: true,
      network: "Public Global Stellar Network ; September 2015",
      logs: logs,
      stats: {
        recent_flagged_count: summarySample.length,
        critical: criticalCount,
        warning: warningCount,
        timestamp: new Date().toISOString()
      },
      context: {
        platform: "The Fortress",
        concierge: "A.L.F.R.E.D. Monitoring Active"
      }
    });

  } catch (error) {
    console.error("[Audit Retrieval Error]: " + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});