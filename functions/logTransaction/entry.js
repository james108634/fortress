/**
 * createTransaction
 * Centralized factory for recording financial ledger entries in The Fortress.
 * Handles: FarmTransaction, StakingTransaction, BondTransaction.
 * Network: Public Global Stellar Network ; September 2015
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    // 1. Hardened Authentication Check
    if (!user) {
      return Response.json({ error: 'Unauthorized: Valid session required.' }, { status: 401 });
    }

    const payload = await req.json();
    const {
      entityName,
      user_email,
      wallet_address,
      transaction_type,
      tx_hash,
      status,
      metadata, // Expected as a JSON object per hardened schemas
      ...data
    } = payload;

    // 2. Entity & Input Validation
    const allowedEntities = ['FarmTransaction', 'StakingTransaction', 'BondTransaction'];
    if (!entityName || !allowedEntities.includes(entityName)) {
      return Response.json({ error: `Invalid entity. Must be one of: ${allowedEntities.join(', ')}` }, { status: 400 });
    }

    if (!user_email || !wallet_address || !transaction_type) {
      return Response.json({ error: 'Missing mandatory fields: user_email, wallet_address, transaction_type' }, { status: 400 });
    }

    // 3. Data Integrity & Normalization
    const now = new Date().toISOString();
    const txRecord = {
      user_email: user_email || user.email,
      user_id: user.id, // Capture the internal ID for relational consistency
      wallet_address,
      transaction_type: transaction_type.toLowerCase(),
      tx_hash: tx_hash || null,
      status: status || 'pending',
      confirmed_at: status === 'confirmed' ? now : null,
      created_at: now,
      metadata: metadata || {}, // Ensure metadata is an object, not a string
      ...data,
    };

    // 4. Persistence using Service Role to ensure record completion
    const entity = base44.asServiceRole.entities[entityName];
    const created = await entity.create(txRecord);

    // 5. Hardened Audit Trail
    // Every financial creation event MUST be logged to the AuditLog
    await base44.asServiceRole.entities.AuditLog.create({
      timestamp: now,
      user_email: user.email,
      user_id: user.id,
      event_type: "transaction_attempt",
      action: `CREATE_${entityName.toUpperCase()}`,
      metadata: {
        record_id: created.id,
        type: transaction_type,
        tx_hash: tx_hash || "PENDING",
        network: "Public Global Stellar Network ; September 2015"
      },
      severity: "info"
    });

    return Response.json({ 
      success: true, 
      id: created.id, 
      network: "Mainnet",
      message: `${entityName} recorded successfully.`
    });

  } catch (error) {
    console.error(`[Transaction Creation Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});