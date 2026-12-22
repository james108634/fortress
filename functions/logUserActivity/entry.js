/**
 * logEvent (Anomaly Detection Sentinel)
 * Monitors, filters, and records platform activity for The Fortress.
 * Network: Public Global Stellar Network ; September 2015
 * * This script identifies suspicious patterns (XSS, SQLi) and rate-limits 
 * high-frequency activity to protect the CVT ecosystem.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const SUSPICIOUS_PATTERNS = [
  /(\bselect\b|\bdrop\b|\binsert\b|\bdelete\b|\bunion\b)/i, // SQL injection
  /(<script|javascript:|onerror=)/i,                          // XSS
  /(\.\.\/)|(\.\.\\)/,                                        // Path traversal
  /(admin|root|config|passwd|\.env)/i,                        // Sensitive path probing
];

// Note: In the current GoDaddy cPanel managed environment, this in-memory 
// store tracks rapid-fire events per session.
const RATE_WINDOWS = {}; 

/**
 * detectAnomalies
 * Analyzes incoming events for security threats or pattern mismatches.
 */
function detectAnomalies(payload) {
  const { action, metadata, session_id, event_type } = payload;
  
  // Inspect both the action and the metadata content for injections
  const metadataString = typeof metadata === 'object' ? JSON.stringify(metadata) : (metadata || '');
  const combined = `${action} ${metadataString}`;

  // 1. Pattern-based detection (Injections/Probing)
  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(combined)) {
      return { 
        flagged: true, 
        severity: 'critical', 
        flag_reason: `Security Threat: Suspicious pattern ${pattern} detected in ${action}` 
      };
    }
  }

  // 2. Rate Limiting (>20 events/session in 60s window)
  if (session_id) {
    const now = Date.now();
    if (!RATE_WINDOWS[session_id]) RATE_WINDOWS[session_id] = [];
    
    // Cleanup old timestamps
    RATE_WINDOWS[session_id] = RATE_WINDOWS[session_id].filter(t => now - t < 60000);
    RATE_WINDOWS[session_id].push(now);

    if (RATE_WINDOWS[session_id].length > 25) {
      return { 
        flagged: true, 
        severity: 'warning', 
        flag_reason: `DoS Protection: ${RATE_WINDOWS[session_id].length} events in 60s window.` 
      };
    }
  }

  // 3. Failed Financial Operations
  // Specifically watching for repeated Soroban or Horizon failures
  if (event_type === 'transaction_attempt' && metadataString.includes('"success":false')) {
    return { 
      flagged: true, 
      severity: 'warning', 
      flag_reason: 'Sequence of failed financial operations detected.' 
    };
  }

  return { flagged: false, severity: 'info', flag_reason: null };
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    const { event_type, page, action, metadata, session_id } = body;
    
    if (!event_type || !action) {
      return Response.json({ error: 'event_type and action are mandatory fields.' }, { status: 400 });
    }

    // Identify Actor
    let user = null;
    try { 
      user = await base44.auth.me(); 
    } catch (_) {
      // Allow unauthenticated logs for login attempts/public page views
    }

    const ip_address = req.headers.get('x-forwarded-for') || 
                       req.headers.get('cf-connecting-ip') || 
                       'internal-network';
    const user_agent = req.headers.get('user-agent') || 'headless-agent';

    // Run Security Scan
    const anomaly = detectAnomalies({ action, metadata, session_id, event_type });

    const now = new Date().toISOString();

    // Construct Log Record matching the hardened AuditLog schema
    const logEntry = {
      timestamp: now,
      user_email: user?.email || 'anonymous',
      user_id: user?.id || null,
      event_type: anomaly.flagged ? 'suspicious' : event_type,
      page: page || 'background-process',
      action,
      metadata: metadata || {}, // metadata is stored as an object, not a string
      ip_address,
      user_agent,
      session_id: session_id || 'system',
      severity: anomaly.severity,
      flagged: anomaly.flagged,
      flag_reason: anomaly.flag_reason || null,
    };

    // Persist to The Fortress Ledger
    const record = await base44.asServiceRole.entities.AuditLog.create(logEntry);

    // If critical, we could optionally trigger an immediate Alfred dispatch here
    if (anomaly.severity === 'critical') {
        console.error(`[SECURITY ALERT]: ${anomaly.flag_reason} from ${ip_address}`);
    }

    return Response.json({ 
        success: true, 
        id: record.id, 
        flagged: anomaly.flagged,
        network: "Public Global Stellar Network ; September 2015"
    });

  } catch (error) {
    console.error(`[Logging Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});