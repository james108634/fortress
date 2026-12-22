/**
 * discordLiquidityBroadcast
 * Broadcasts liquidity pool updates to Discord via webhook.
 * Network: Public Global Stellar Network ; September 2015
 *
 * Modes:
 * 1. Entity event (from AuditLog automation) — posts a specific liquidity event.
 * 2. Scheduled — fetches top Stellar AMM pools and posts a summary.
 * * SECURITY: Scheduled mode requires CRON_SECRET header.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const HORIZON = "https://horizon.stellar.org";
const WEBHOOK_URL = Deno.env.get("DISCORD_WEBHOOK_URL");

// Hardened Asset Labels for The Fortress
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

/**
 * Format large numbers for Discord readability
 */
function fmt(n) {
  const num = typeof n === "string" ? parseFloat(n) : n;
  if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
  return num.toFixed(2);
}

async function postToDiscord(payload) {
  if (!WEBHOOK_URL) throw new Error("DISCORD_WEBHOOK_URL is missing.");
  
  const res = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Discord webhook error: ${text}`);
  }
}

/**
 * MODE 2: Scheduled Summary
 * Fetches the most active pools on the Stellar Mainnet.
 */
async function handleScheduled() {
  const res = await fetch(`${HORIZON}/liquidity_pools?order=desc&limit=5`);
  if (!res.ok) throw new Error(`Horizon error: ${res.status}`);
  const data = await res.json();
  const pools = data._embedded?.records || [];

  const lines = pools.map((pool, i) => {
    const [a, b] = pool.reserves || [];
    if (!a || !b) return "";
    const labelA = assetLabel(a);
    const labelB = assetLabel(b);
    const fee = ((pool.fee_bp || 30) / 100).toFixed(2);
    const accounts = parseInt(pool.total_trustlines || 0).toLocaleString();
    const link = `https://stellar.expert/explorer/public/liquidity-pool/${pool.id}`;
    
    return `**${i + 1}. ${labelA} / ${labelB}**\n` +
      `> Reserves: \`${fmt(a.amount)} ${labelA}\` + \`${fmt(b.amount)} ${labelB}\`\n` +
      `> Shares: \`${fmt(pool.total_shares)}\` · LPs: \`${accounts}\` · Fee: \`${fee}%\`\n` +
      `> [View on Stellar Expert](${link})`;
  }).filter(Boolean).join("\n\n");

  await postToDiscord({
    username: "The Fortress",
    avatar_url: "https://media.base44.com/images/public/69c74787239ceaa83e8c0156/66652d037_download.png",
    embeds: [{
      title: "🏦 Stellar AMM Liquidity Status",
      description: lines || "No active pool data retrieved.",
      color: 0xF59E0B, // Gold
      footer: { text: "The Fortress · Stellar Mainnet (September 2015) · Informational Only" },
      timestamp: new Date().toISOString(),
    }],
  });
}

/**
 * MODE 1: AuditLog Event
 * Triggered when a user performs a liquidity action.
 */
async function handleEntityEvent(auditLog) {
  // Hardening: metadata is now a JSON object in our production schema
  const meta = typeof auditLog.metadata === 'string' 
    ? JSON.parse(auditLog.metadata || "{}") 
    : (auditLog.metadata || {});

  const action = auditLog.action || "";
  const isDeposit = action.toLowerCase().includes("deposit") || action.toLowerCase().includes("add");
  const isWithdraw = action.toLowerCase().includes("withdraw") || action.toLowerCase().includes("remove");
  
  const label = isDeposit ? "💧 Liquidity Provision" : isWithdraw ? "🔥 Liquidity Withdrawal" : "🔄 Liquidity Event";
  const color = isDeposit ? 0x34D399 : isWithdraw ? 0xF87171 : 0x94A3B8;

  const fields = [
    { name: "Fortress User", value: auditLog.user_email || "System Account", inline: true },
    { name: "Operation", value: action.replace(/_/g, ' '), inline: true },
  ];

  if (meta.tx_hash) {
    fields.push({
      name: "Stellar Mainnet Transaction",
      value: `[View TX ${meta.tx_hash.slice(0, 8)}…](https://stellar.expert/explorer/public/tx/${meta.tx_hash})`,
      inline: false,
    });
  }

  await postToDiscord({
    username: "The Fortress",
    avatar_url: "https://media.base44.com/images/public/69c74787239ceaa83e8c0156/66652d037_download.png",
    embeds: [{
      title: label,
      color,
      fields,
      footer: { text: "Fortress Ledger · Public Global Stellar Network ; September 2015" },
      timestamp: new Date().toISOString(),
    }],
  });
}

Deno.serve(async (req) => {
  try {
    const cronSecret = Deno.env.get("CRON_SECRET");
    const authHeader = req.headers.get("Authorization");

    const body = await req.json();

    // 1. Check if this is an Entity Automation Event
    if (body.event && body.data) {
      await handleEntityEvent(body.data);
      return Response.json({ success: true, mode: "event" });
    } 

    // 2. Otherwise, check for Scheduled Cron Security
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return Response.json({ error: "Unauthorized: Invalid CRON_SECRET" }, { status: 403 });
    }

    await handleScheduled();
    return Response.json({ success: true, mode: "scheduled" });

  } catch (error) {
    console.error(`[Discord Broadcast Error]: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
});