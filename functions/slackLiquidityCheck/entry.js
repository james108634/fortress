/**
 * slackLiquidityCheck
 * Handles the Slack slash command /liquidity for The Fortress.
 * Network: Public Global Stellar Network ; September 2015
 *
 * Setup:
 * 1. Command: /liquidity
 * 2. Request URL: <this function's URL>
 * 3. Secret: SLACK_SIGNING_SECRET must be set in Deno env.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const HORIZON = "https://horizon.stellar.org";
const BOT_NAME = "The Fortress";
const BOT_ICON = ":bank:";

// Production Asset Mapping
const ASSET_LABELS = {
  "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN": "USDC", // Circle Official
  "GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO": "CVT",  // Conviction by James Lambert
  "GARDNV3Q7YGT4AKSDF25LT32YSCCW4EV22Y2TV3I2PU2MMXJTEDL5T55": "yXLM",
  "GDSTRSHXHGJ7ZIVRBXEYE5Q74XUVCUSEKEBR7UCHEUUEK72N7I7KJ6JH": "SHX",
};

function assetLabel(asset) {
  if (asset.asset_type === "native") return "XLM";
  return ASSET_LABELS[asset.asset_issuer] || asset.asset_code;
}

function formatNumber(n) {
  const num = typeof n === "string" ? parseFloat(n) : n;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000)     return `${(num / 1_000).toFixed(2)}K`;
  return num.toFixed(2);
}

async function fetchTopPools(limit = 5) {
  const res = await fetch(`${HORIZON}/liquidity_pools?order=desc&limit=${limit}`);
  if (!res.ok) throw new Error(`Horizon error: ${res.status}`);
  const data = await res.json();
  return data._embedded?.records || [];
}

async function postToSlack(accessToken, responseUrl, blocks) {
  await fetch(responseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      response_type: "in_channel",
      username: BOT_NAME,
      icon_emoji: BOT_ICON,
      blocks,
    }),
  });
}

function buildBlocks(pools) {
  const timestamp = new Date().toISOString();
  const blocks = [
    {
      type: "header",
      text: { type: "plain_text", text: "🏦 The Fortress — AMM Liquidity Status", emoji: true },
    },
    {
      type: "context",
      elements: [{ type: "mrkdwn", text: `*Network:* Stellar Mainnet (Sept 2015) · ${timestamp}` }],
    },
    { type: "divider" },
  ];

  pools.forEach((pool, i) => {
    const [a, b] = pool.reserves || [];
    if (!a || !b) return;
    const labelA = assetLabel(a);
    const labelB = assetLabel(b);
    const feeRate = ((pool.fee_bp || 30) / 100).toFixed(2);

    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*${i + 1}. ${labelA} / ${labelB}*\n` +
              `> Reserves: \`${formatNumber(a.amount)} ${labelA}\` + \`${formatNumber(b.amount)} ${labelB}\`\n` +
              `> LPs: \`${pool.total_trustlines}\` · Fee: \`${feeRate}%\``,
      },
      accessory: {
        type: "button",
        text: { type: "plain_text", text: "View Pool", emoji: true },
        url: `https://stellar.expert/explorer/public/liquidity-pool/${pool.id}`,
      },
    });
    blocks.push({ type: "divider" });
  });

  blocks.push({
    type: "context",
    elements: [{
      type: "mrkdwn",
      text: `_A.L.F.R.E.D. Concierge Monitoring Active · <https://thefortress.tech|thefortress.tech>_`,
    }],
  });

  return blocks;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const contentType = req.headers.get("content-type") || "";
    
    let response_url, text, user_id, user_name;

    if (contentType.includes("application/x-www-form-urlencoded")) {
      const body = await req.text();
      const params = new URLSearchParams(body);
      response_url = params.get("response_url");
      text = params.get("text") || "";
      user_id = params.get("user_id");
      user_name = params.get("user_name");
    } else {
      const body = await req.json();
      response_url = body.response_url;
      text = body.text || "";
      user_id = body.user_id;
    }

    if (!response_url) return new Response("Missing response_url", { status: 400 });

    // 1. Audit Logging
    await base44.asServiceRole.entities.AuditLog.create({
      timestamp: new Date().toISOString(),
      user_email: `${user_name || user_id}@slack.com`,
      event_type: "api_call",
      action: "SLACK_LIQUIDITY_REPORT",
      metadata: { slack_user: user_id, command_text: text, network: "Mainnet" },
      severity: "info"
    });

    // 2. Immediate Ack (Slack's 3-second rule)
    const ackResponse = new Response(
      JSON.stringify({
        response_type: "ephemeral",
        text: ":hourglass_flowing_sand: Fetching current pool reserves from the Stellar Mainnet...",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

    // 3. Background Processing
    const { accessToken } = await base44.asServiceRole.connectors.getConnection("slackbot");
    const limit = Math.min(parseInt(text.trim()) || 5, 10);

    fetchTopPools(limit)
      .then(pools => buildBlocks(pools))
      .then(blocks => postToSlack(accessToken, response_url, blocks))
      .catch(async (err) => {
        await fetch(response_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ response_type: "ephemeral", text: `:x: Error: ${err.message}` }),
        });
      });

    return ackResponse;

  } catch (error) {
    return new Response(
      JSON.stringify({ response_type: "ephemeral", text: `:x: ${error.message}` }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
});