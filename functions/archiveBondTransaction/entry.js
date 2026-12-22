/**
 * archiveBondTransaction
 * * Archives a processed bond contract transaction to a Google Sheet for auditing.
 * Network: Stellar Mainnet (September 2015)
 * * First call creates the spreadsheet automatically and returns its URL.
 * Set the returned spreadsheet_id as the BOND_AUDIT_SHEET_ID secret to reuse it.
 *
 * Expected payload:
 * {
 * tx_hash:        string,
 * bond_type:      string,  // "bond_purchase" | "bond_claim"
 * wallet_address: string,
 * amount:         number,
 * asset:          string,
 * term_days:      number,
 * yield_rate:     string,
 * maturity_date:  string,
 * status:         string,
 * user_email:     string,
 * notes:          string,
 * }
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const SHEETS_BASE = "https://sheets.googleapis.com/v4/spreadsheets";
const SHEET_NAME  = "Bond Transactions";

// Corrected Audit Headers for The Fortress
const HEADERS = [
  "Timestamp (UTC)", 
  "TX Hash", 
  "Bond Type", 
  "User Email",
  "Wallet Address", 
  "Amount", 
  "Asset", 
  "Term (Days)",
  "Yield Rate", 
  "Maturity Date", 
  "Status", 
  "Stellar Expert Link", 
  "Notes",
];

async function sheetsRequest(method, url, accessToken, body) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data;
  try { 
    data = JSON.parse(text); 
  } catch { 
    throw new Error(`Sheets API error (non-JSON): ${text.slice(0, 200)}`); 
  }

  if (!res.ok) {
    throw new Error(`Sheets API error: ${data?.error?.message || JSON.stringify(data)}`);
  }
  return data;
}

async function createSpreadsheet(accessToken) {
  // 1. Create blank spreadsheet with a professional title
  const created = await sheetsRequest("POST", SHEETS_BASE, accessToken, {
    properties: { title: "The Fortress — Bond Audit Ledger (Stellar Mainnet)" },
  });
  const spreadsheetId = created.spreadsheetId;

  // 2. Rename default sheet to Bond Transactions
  const sheetId = created.sheets[0].properties.sheetId;
  await sheetsRequest("POST", `${SHEETS_BASE}/${spreadsheetId}:batchUpdate`, accessToken, {
    requests: [{
      updateSheetProperties: {
        properties: { sheetId, title: SHEET_NAME },
        fields: "title",
      },
    }],
  });

  // 3. Write headers and format them (optional but helpful for production)
  await sheetsRequest(
    "PUT",
    `${SHEETS_BASE}/${spreadsheetId}/values/${encodeURIComponent(SHEET_NAME)}!A1:M1?valueInputOption=RAW`,
    accessToken,
    { values: [HEADERS] }
  );

  return spreadsheetId;
}

async function appendRow(accessToken, spreadsheetId, row) {
  return sheetsRequest(
    "POST",
    `${SHEETS_BASE}/${spreadsheetId}/values/${encodeURIComponent(SHEET_NAME)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    { values: [row] }
  );
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    // Security check: Only authenticated users (admins) should be archiving audit data
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await req.json();
    const { 
      tx_hash, 
      bond_type, 
      wallet_address, 
      amount, 
      asset, 
      term_days, 
      yield_rate, 
      maturity_date, 
      status, 
      user_email, 
      notes 
    } = payload;

    // Payload Validation
    if (!tx_hash)   return Response.json({ error: "tx_hash is required for Stellar Audit" }, { status: 400 });
    if (!bond_type) return Response.json({ error: "bond_type is required" }, { status: 400 });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googlesheets");

    let spreadsheetId = Deno.env.get("BOND_AUDIT_SHEET_ID")?.trim();
    let created = false;

    if (!spreadsheetId) {
      spreadsheetId = await createSpreadsheet(accessToken);
      created = true;
    }

    // Standardized Stellar Mainnet link (Public Global Stellar Network ; September 2015)
    const stellarExpertLink = `https://stellar.expert/explorer/public/tx/${tx_hash}`;

    const row = [
      new Date().toISOString(), // Using ISO for better sheet sorting
      tx_hash,
      bond_type,
      user_email || user.email,
      wallet_address || "",
      amount != null ? String(amount) : "0",
      asset || "CVT",
      term_days != null ? String(term_days) : "",
      yield_rate || "",
      maturity_date || "",
      status || "confirmed",
      stellarExpertLink,
      notes || "",
    ];

    try {
      await appendRow(accessToken, spreadsheetId, row);
    } catch (e) {
      if (e.message.includes("not found") || e.message.includes("404")) {
        // Stored ID is stale or deleted — create fresh sheet to recover
        spreadsheetId = await createSpreadsheet(accessToken);
        created = true;
        await appendRow(accessToken, spreadsheetId, row);
      } else {
        throw e;
      }
    }

    // Log to AuditLog using our hardened object schema
    await base44.asServiceRole.entities.AuditLog.create({
      user_email: user_email || user.email,
      event_type: "compliance_event",
      action: `BOND_ARCHIVED_${bond_type.toUpperCase()}`,
      metadata: { 
        tx_hash, 
        amount, 
        asset, 
        spreadsheet_id: spreadsheetId,
        network: "Public Global Stellar Network ; September 2015"
      },
      severity: "info",
    });

    return Response.json({
      success: true,
      spreadsheet_id: spreadsheetId,
      spreadsheet_url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
      ...(created ? { note: "New spreadsheet created. Set BOND_AUDIT_SHEET_ID secret to this spreadsheet_id to reuse it." } : {}),
    });

  } catch (error) {
    console.error(`[Archive Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});