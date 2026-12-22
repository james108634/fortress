/**
 * sendTradeConfirmation
 * Sends a styled HTML trade execution receipt to the user's email via Gmail.
 *
 * This function handles the construction of a multi-part MIME message and
 * dispatches it through the Gmail API.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const STELLAR_EXPERT_TX = "https://stellar.expert/explorer/public/tx/";
const FROM_EMAIL = "james@thefortress.tech";
const FROM_NAME = "The Fortress";

/**
 * Builds a Base64URL encoded MIME message compatible with the Gmail API.
 */
function buildMimeMessage(to, subject, htmlBody, fromName, fromEmail) {
  const boundary = `boundary_${Date.now()}`;
  const raw = [
    `From: ${fromName} <${fromEmail}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset="UTF-8"`,
    `Content-Transfer-Encoding: 7bit`,
    ``,
    htmlBody,
    ``,
    `--${boundary}--`,
  ].join("\r\n");

  // Gmail API requires base64url encoding
  return btoa(unescape(encodeURIComponent(raw)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Maps internal trade types to human-readable labels.
 */
function tradeTypeLabel(type) {
  const labels = {
    swap:               "Swap Executed",
    stake:              "Assets Staked",
    unstake:            "Assets Unstaked",
    bond_purchase:      "Bond Purchased",
    bond_claim:         "Bond Claimed",
    liquidity_deposit:  "Liquidity Deposited",
    liquidity_withdraw: "Liquidity Withdrawn",
    claim_reward:       "Rewards Claimed",
  };
  return labels[type] || "Transaction Confirmed";
}

/**
 * Generates the HTML template for the trade receipt.
 */
function buildHtml({ trade_type, from_asset, to_asset, from_amount, to_amount, tx_hash, user_name, extra }) {
  const label = tradeTypeLabel(trade_type);
  const timestamp = new Date().toUTCString();
  const txLink = tx_hash ? `${STELLAR_EXPERT_TX}${tx_hash}` : null;

  const extraRows = extra
    ? Object.entries(extra)
        .map(([k, v]) => `
          <tr>
            <td style="padding:8px 0;color:#94a3b8;font-size:13px;border-bottom:1px solid rgba(255,255,255,0.05);">${k}</td>
            <td style="padding:8px 0;color:#e2e8f0;font-size:13px;text-align:right;font-family:monospace;border-bottom:1px solid rgba(255,255,255,0.05);">${v}</td>
          </tr>`)
        .join("")
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${label}</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0a0f;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0a0f;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background-color:#0e0e16;border:1px solid rgba(255,255,255,0.1);border-radius:16px;overflow:hidden;max-width:560px;width:100%;">
        <tr>
          <td style="background:linear-gradient(135deg,#f59e0b,#d97706);padding:28px 32px;text-align:center;">
            <div style="font-size:22px;font-weight:900;color:#000;letter-spacing:-0.5px;text-transform:uppercase;">
              &#9632; THE <span style="color:#78350f;">FORTRESS</span>
            </div>
            <div style="font-size:13px;color:#451a03;margin-top:4px;font-weight:600;">Trade Execution Receipt</div>
          </td>
        </tr>

        <tr><td style="padding:32px;">
          <p style="margin:0 0 4px;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Transaction Type</p>
          <p style="margin:0 0 24px;color:#fbbf24;font-size:24px;font-weight:800;">${label}</p>

          <p style="margin:0 0 20px;color:#cbd5e1;font-size:15px;line-height:1.5;">
            Hello${user_name ? `, ${user_name}` : ""}. Your transaction has been successfully executed and settled on the Stellar network.
          </p>

          <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(255,255,255,0.1);border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:24px;">
            ${from_amount && from_asset ? `
            <tr>
              <td style="padding:12px 0;color:#94a3b8;font-size:13px;">Amount Sent</td>
              <td style="padding:12px 0;color:#f1f5f9;font-size:14px;text-align:right;font-family:monospace;">${from_amount} ${from_asset}</td>
            </tr>` : ""}
            ${to_amount && to_asset ? `
            <tr>
              <td style="padding:12px 0;color:#94a3b8;font-size:13px;">Amount Received</td>
              <td style="padding:12px 0;color:#34d399;font-size:14px;text-align:right;font-family:monospace;">${to_amount} ${to_asset}</td>
            </tr>` : ""}
            ${extraRows}
            <tr>
              <td style="padding:12px 0;color:#94a3b8;font-size:13px;">Network</td>
              <td style="padding:12px 0;color:#f1f5f9;font-size:13px;text-align:right;">Stellar Mainnet</td>
            </tr>
            <tr>
              <td style="padding:12px 0;color:#94a3b8;font-size:13px;">Timestamp</td>
              <td style="padding:12px 0;color:#f1f5f9;font-size:13px;text-align:right;">${timestamp}</td>
            </tr>
          </table>

          ${tx_hash ? `
          <div style="background:rgba(255,255,255,0.03);border-radius:8px;padding:16px;margin-bottom:24px;">
            <p style="margin:0 0 8px;color:#94a3b8;font-size:11px;text-transform:uppercase;">Transaction Hash</p>
            <p style="margin:0;color:#f1f5f9;font-family:monospace;font-size:11px;word-break:break-all;">${tx_hash}</p>
          </div>` : ""}

          ${txLink ? `
          <div style="text-align:center;margin-bottom:32px;">
            <a href="${txLink}" style="display:inline-block;background-color:#fbbf24;color:#000;font-weight:800;font-size:14px;padding:14px 32px;border-radius:12px;text-decoration:none;">
              View on Stellar Expert &#8594;
            </a>
          </div>` : ""}

          <p style="margin:0;color:#475569;font-size:11px;line-height:1.6;text-align:center;">
            This is an automated receipt. If you did not initiate this transaction, please contact us at <a href="mailto:${FROM_EMAIL}" style="color:#fbbf24;text-decoration:none;">${FROM_EMAIL}</a>.
          </p>
        </td></tr>

        <tr>
          <td style="background-color:rgba(255,255,255,0.03);border-top:1px solid rgba(255,255,255,0.06);padding:24px 32px;text-align:center;">
            <p style="margin:0;color:#64748b;font-size:11px;">© 2026 The Fortress · Assets remain in your custody · <a href="mailto:${FROM_EMAIL}" style="color:#fbbf24;text-decoration:none;">Support</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    // Security check: authenticated user required
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await req.json();
    const { to_email, trade_type, from_asset, to_asset, from_amount, to_amount, tx_hash, user_name, extra } = payload;

    // Validation
    if (!to_email || !trade_type) {
      return Response.json({ error: "Missing required fields: to_email and trade_type" }, { status: 400 });
    }

    // Connect to Gmail
    const { accessToken } = await base44.asServiceRole.connectors.getConnection("gmail");

    const subject = `✅ ${tradeTypeLabel(trade_type)} — ${FROM_NAME}`;
    const htmlBody = buildHtml({ trade_type, from_asset, to_asset, from_amount, to_amount, tx_hash, user_name, extra });
    const encodedMessage = buildMimeMessage(to_email, subject, htmlBody, FROM_NAME, FROM_EMAIL);

    // Send via Gmail API
    const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: encodedMessage }),
    });

    if (!res.ok) {
      const err = await res.json();
      console.error("[Gmail API Error]:", err);
      return Response.json({ error: err?.error?.message || "Failed to dispatch email via Gmail" }, { status: 502 });
    }

    const result = await res.json();
    
    // Success response
    return Response.json({ 
      success: true, 
      message_id: result.id,
      recipient: to_email 
    });

  } catch (error) {
    console.error("[Deno Server Error]:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});