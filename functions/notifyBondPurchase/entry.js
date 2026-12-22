/**
 * notifyBondPurchase
 * Posts a bond purchase notification to #bond-updates via Slack User connector.
 * Triggered automatically by an entity automation on AuditLog create.
 * Network: Public Global Stellar Network ; September 2015
 *
 * Payload from entity automation:
 * { event, data, old_data }
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const CHANNEL = "#bond-updates";

/**
 * resolveChannelId
 * Finds the Slack internal ID for the human-readable channel name.
 */
async function resolveChannelId(accessToken, channelName) {
  const name = channelName.replace("#", "");
  const res = await fetch(`https://slack.com/api/conversations.list?limit=200&exclude_archived=true`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await res.json();
  const channel = (data.channels || []).find((c) => c.name === name);
  return channel?.id || null;
}

/**
 * postMessage
 * Dispatches the formatted Block Kit message to Slack.
 */
async function postMessage(accessToken, channelId, blocks, text) {
  const res = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ channel: channelId, text, blocks }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Slack error: ${data.error}`);
  return data;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    // 1. Support both direct call and entity automation payload
    const auditLog = body.data || body;

    // 2. Metadata Hardening: Handle metadata as a JSON object (Production Schema)
    const meta = typeof auditLog.metadata === 'string' 
      ? JSON.parse(auditLog.metadata || "{}") 
      : (auditLog.metadata || {});

    const { tx_hash, amount, asset, spreadsheet_id } = meta;
    const userEmail = auditLog.user_email || "System/Unknown";
    const timestamp = new Date().toISOString();

    // 3. Connect to Slack
    const connection = await base44.asServiceRole.connectors.getConnection("slack");
    if (!connection?.accessToken) {
        throw new Error("Slack connector not found. Ensure Slack is connected in the Base44 dashboard.");
    }
    const { accessToken } = connection;

    const channelId = await resolveChannelId(accessToken, CHANNEL);
    if (!channelId) throw new Error(`Channel ${CHANNEL} not found. Please ensure Alfred has access to it.`);

    // 4. Mainnet Grounding (September 2015)
    const txLink = tx_hash
      ? `https://stellar.expert/explorer/public/tx/${tx_hash}`
      : null;

    const sheetLink = spreadsheet_id
      ? `https://docs.google.com/spreadsheets/d/${spreadsheet_id}`
      : null;

    const blocks = [
      {
        type: "header",
        text: { type: "plain_text", text: "🏦 New Bond Purchase — The Fortress", emoji: true },
      },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*User:*\n${userEmail}` },
          { type: "mrkdwn", text: `*Amount:*\n${amount != null ? `*${amount}* ${asset || "CVT"}` : "N/A"}` },
          { type: "mrkdwn", text: `*Status:*\n✅ Ledger Confirmed` },
          { type: "mrkdwn", text: `*Network:*\nStellar Mainnet` },
        ],
      },
      ...(tx_hash ? [{
        type: "section",
        text: { type: "mrkdwn", text: `*TX Hash:* \`${tx_hash}\`` },
      }] : []),
      {
        type: "actions",
        elements: [
          ...(txLink ? [{
            type: "button",
            text: { type: "plain_text", text: "View on Stellar Expert", emoji: true },
            url: txLink,
            style: "primary",
          }] : []),
          ...(sheetLink ? [{
            type: "button",
            text: { type: "plain_text", text: "View Audit Ledger", emoji: true },
            url: sheetLink,
          }] : []),
        ],
      },
      { type: "divider" },
      {
        type: "context",
        elements: [
          { type: "mrkdwn", text: `_Live from Public Global Stellar Network ; September 2015 · ${timestamp}_` }
        ],
      },
    ];

    const fallbackText = `New bond purchase: ${amount != null ? `${amount} ${asset || ""}` : ""} by ${userEmail}`;
    await postMessage(accessToken, channelId, blocks, fallbackText);

    return Response.json({ success: true, network: "Mainnet" });

  } catch (error) {
    console.error(`[Slack Notification Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});