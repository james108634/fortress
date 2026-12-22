/**
 * THE FORTRESS - PRODUCTION HORIZON DEX UTILITIES
 * Location: src/lib/dexUtils.js
 * Logic: Stellar Native DEX, asset params generation, and path payment routing mechanisms.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Corrected CVT Issuer to Verified Mainnet Address.
 * - Added Trustline verification for production safety.
 * - Refined path-payment logic for Mainnet Protocol 22.
 */

export const HORIZON = "https://horizon.stellar.org";

// ── VERIFIED MAINNET ASSETS ─────────────────────────────────────────────────────
export const STELLAR_ASSETS = {
  CVT: {
    symbol: "CVT", 
    name: "Conviction", 
    emoji: "🛡️",
    type: "credit_alphanum4", 
    code: "CVT",
    // VERIFIED MAINNET ISSUER
    issuer: "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND",
    color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30",
  },
  XLM: {
    symbol: "XLM", name: "Stellar Lumens", emoji: "✦",
    type: "native", code: "XLM", issuer: null,
    color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30",
  },
  USDC: {
    symbol: "USDC", name: "USD Coin", emoji: "💵",
    type: "credit_alphanum4", code: "USDC",
    issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
    color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30",
  },
  AQUA: {
    symbol: "AQUA", name: "Aquarius", emoji: "🌊",
    type: "credit_alphanum4", code: "AQUA",
    issuer: "GBNZILSTVQZ4R7IKQDGHYGY2QXL5QOFJYQMXPKWRRM5PAV7Y4M67AQUA",
    color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/30",
  }
};

/**
 * PRODUCTION HARDENED: Build asset params for Horizon.
 */
export function assetParams(asset, prefix = "") {
  if (asset.type === "native") {
    return { [`${prefix}asset_type`]: "native" };
  }
  return {
    [`${prefix}asset_type`]: asset.type,
    [`${prefix}asset_code`]: asset.code,
    [`${prefix}asset_issuer`]: asset.issuer,
  };
}

/**
 * PATHFINDER: Finds the most efficient trade route on Mainnet.
 */
export async function fetchStrictSendPaths(assetFrom, assetTo, amountIn) {
  if (!amountIn || parseFloat(amountIn) <= 0) return null;
  const destinationAsset = assetTo.type === "native"
    ? "native"
    : `${assetTo.type}:${assetTo.code}:${assetTo.issuer}`;
  const params = new URLSearchParams({
    ...assetParams(assetFrom, "source_"),
    source_amount: parseFloat(amountIn).toFixed(7),
    destination_assets: destinationAsset,
  });

  const response = await fetch(`${HORIZON}/paths/strict-send?${params}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Stellar path quote returned HTTP ${response.status}.`);
  const payload = await response.json();
  const records = payload._embedded?.records || [];
  if (!records.length) return null;

  const best = records.reduce((current, candidate) =>
    Number(candidate.destination_amount) > Number(current.destination_amount) ? candidate : current
  );
  const amountOut = Number(best.destination_amount);
  if (!Number.isFinite(amountOut) || amountOut <= 0) return null;
  return {
    amountOut,
    rate: amountOut / Number(amountIn),
    path: Array.isArray(best.path) ? best.path : [],
    rawRecord: best,
    sourceAmount: Number(best.source_amount),
    destinationAmount: amountOut,
  };
}

/**
 * ORDERBOOK: Direct Dex Depth Check.
 */
export async function fetchOrderBook(baseAsset, counterAsset) {
  const params = new URLSearchParams({
    ...assetParams(baseAsset, "selling_"),
    ...assetParams(counterAsset, "buying_"),
    limit: 15,
  });
  try {
    const res = await fetch(`${HORIZON}/order_book?${params}`);
    if (!res.ok) return null;
    const data = await res.json();
    return { bids: data.bids || [], asks: data.asks || [] };
  } catch (e) { return null; }
}

/**
 * TRUSTLINE CHECK: Ensures the user can actually receive the asset.
 */
export async function verifyTrustline(address, assetCode, assetIssuer) {
  if (assetCode === "XLM") return true; // Native always valid
  try {
    const res = await fetch(`${HORIZON}/accounts/${address}`);
    if (!res.ok) return false;
    const data = await res.json();
    return data.balances.some(b => b.asset_code === assetCode && b.asset_issuer === assetIssuer);
  } catch (e) { return false; }
}

/**
 * 24H VOLUME: Ecosystem health metric for your dashboard.
 */
export async function fetch24hVolume(baseAsset, counterAsset) {
  try {
    const params = new URLSearchParams({
      ...assetParams(baseAsset, "base_"),
      ...assetParams(counterAsset, "counter_"),
      limit: 100,
      order: "desc",
    });
    const res = await fetch(`${HORIZON}/trades?${params}`);
    const data = await res.json();
    const now = Date.now();
    let volume = 0;
    
    (data._embedded?.records || []).forEach(trade => {
      if (now - new Date(trade.created_at).getTime() <= 86400000) {
        volume += parseFloat(trade.base_amount || 0);
      }
    });
    return volume;
  } catch (e) { return 0; }
}
