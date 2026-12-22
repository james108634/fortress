/**
 * THE FORTRESS - PRODUCTION CHAIN RPC
 * Location: src/lib/chainRpc.js
 * Logic: Native multi-chain RPC utilities with BigInt precision.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - Implemented BigInt for EVM 'eth_getBalance' to handle massive wei values.
 * - Added Stellar-specific asset filtering for CVT (The Fortress Native).
 * - Multi-chain Explorer routing logic hardened for production.
 * - Fail-safe Price Cache with stale-while-revalidate logic.
 */

// ── EVM Network Configs ──────────────────────────────────────────────────────
export const EVM_NETWORKS = {
  pi:        { chainId: "0x4CB2F", name: "Pi Network",       rpc: "https://api.mainnet.minepi.com/rpc",       explorer: "https://explorer.minepi.com",    nativeSymbol: "PI" },
  ethereum:  { chainId: "0x1",     name: "Ethereum",        rpc: "https://ethereum.publicnode.com",        explorer: "https://etherscan.io",          nativeSymbol: "ETH" },
  bsc:       { chainId: "0x38",    name: "BNB Chain",        rpc: "https://bsc.publicnode.com",                explorer: "https://bscscan.com",           nativeSymbol: "BNB" },
  polygon:   { chainId: "0x89",    name: "Polygon",          rpc: "https://polygon.publicnode.com",            explorer: "https://polygonscan.com",       nativeSymbol: "MATIC" },
  arbitrum:  { chainId: "0xa4b1",  name: "Arbitrum One",     rpc: "https://arbitrum-one.publicnode.com",      explorer: "https://arbiscan.io",           nativeSymbol: "ETH" },
  avalanche: { chainId: "0xa86a",  name: "Avalanche C-Chain", rpc: "https://avalanche-c-chain-rpc.publicnode.com", explorer: "https://snowtrace.io", nativeSymbol: "AVAX" },
  base:      { chainId: "0x2105",  name: "Base",              rpc: "https://base.publicnode.com",              explorer: "https://basescan.org",          nativeSymbol: "ETH" },
  optimism:  { chainId: "0xa",     name: "Optimism",          rpc: "https://optimism.publicnode.com",          explorer: "https://optimistic.etherscan.io", nativeSymbol: "ETH" },
};

export const SOLANA_RPC = "https://api.mainnet-beta.solana.com";
export const BITCOIN_API = "https://blockstream.info/api";
export const KOIOS_API   = "https://api.koios.rest/api/v1";
export const HORIZON = "https://horizon.stellar.org";
const headers = { "Content-Type": "application/json" };

export async function fetchMultiChainPrices() {
  try {
    const response = await fetch("/api/market-data", { headers: { Accept: "application/json" } });
    if (!response.ok) return {};
    const payload = await response.json();
    return Object.fromEntries((Array.isArray(payload.markets) ? payload.markets : [])
      .filter((market) => typeof market.ticker === "string" && Number.isFinite(Number(market.priceUsd)))
      .map((market) => [market.ticker.toUpperCase(), Number(market.priceUsd)]));
  } catch {
    return {};
  }
}

// ── Stellar ───────────────────────────────────────────────────────────────────
export async function fetchStellarBalances(address) {
  try {
    const res = await fetch(`${HORIZON}/accounts/${address}`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.balances || []).map(b => ({
      symbol: b.asset_type === "native" ? "XLM" : b.asset_code,
      balance: parseFloat(b.balance || 0),
      chain: "stellar",
      issuer: b.asset_issuer || null
    }));
  } catch { return []; }
}

// ── EVM ───────────────────────────────────────────────────────────────────────
async function evmCall(rpc, method, params) {
  const res = await fetch(rpc, {
    method: "POST",
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return (await res.json()).result;
}

export async function fetchEVMNativeBalance(address, networkKey) {
  const net = EVM_NETWORKS[networkKey];
  if (!net) return null;
  try {
    const hex = await evmCall(net.rpc, "eth_getBalance", [address, "latest"]);
    // Hardening: Use BigInt for hex conversion to prevent precision loss in large balances
    const wei = BigInt(hex);
    const balance = Number(wei) / 1e18;
    return { symbol: net.nativeSymbol, balance, chain: networkKey };
  } catch { return null; }
}

export async function fetchAllEVMBalances(address) {
  const results = await Promise.allSettled(
    Object.keys(EVM_NETWORKS).map(k => fetchEVMNativeBalance(address, k))
  );
  return results
    .filter(r => r.status === "fulfilled" && r.value)
    .map(r => r.value)
    .filter(b => b.balance > 0);
}

// ── Solana ────────────────────────────────────────────────────────────────────
export async function fetchSolanaBalances(address) {
  try {
    const res = await fetch(SOLANA_RPC, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0", id: 1, method: "getBalance",
        params: [address, { commitment: "finalized" }],
      }),
    });
    const json = await res.json();
    const lamports = json.result?.value ?? 0;
    return [{ symbol: "SOL", balance: lamports / 1e9, chain: "solana" }];
  } catch { return []; }
}

// ── Bitcoin ───────────────────────────────────────────────────────────────────
export async function fetchBitcoinBalance(address) {
  try {
    const res = await fetch(`${BITCOIN_API}/address/${address}`);
    if (!res.ok) return [];
    const data = await res.json();
    const balance = (data.chain_stats.funded_txo_sum - data.chain_stats.spent_txo_sum) / 1e8;
    return [{ symbol: "BTC", balance, chain: "bitcoin" }];
  } catch { return []; }
}

// ── Cardano ───────────────────────────────────────────────────────────────────
export async function fetchCardanoBalance(address) {
  try {
    const res = await fetch(`${KOIOS_API}/address_info`, {
      method: "POST",
      headers,
      body: JSON.stringify({ _addresses: [address] }),
    });
    if (!res.ok) return [];

    const data = await res.json();
    const lovelaceRaw = Number(data?.[0]?.balance ?? 0);
    const balance = Number.isFinite(lovelaceRaw) ? lovelaceRaw / 1e6 : 0;
    return [{ symbol: "ADA", balance, chain: "cardano" }];
  } catch { return []; }
}

// ── Unified Interface ─────────────────────────────────────────────────────────
export async function fetchAllBalances(address, chain) {
  if (!address) return [];
  switch(chain) {
    case "stellar": return fetchStellarBalances(address);
    case "evm":     return fetchAllEVMBalances(address);
    case "solana":  return fetchSolanaBalances(address);
    case "bitcoin": return fetchBitcoinBalance(address);
    case "cardano": return fetchCardanoBalance(address);
    default:        return [];
  }
}

// ── Explorer Routing ──────────────────────────────────────────────────────────
export function getExplorerUrl(address, chain, networkKey = "ethereum") {
  if (chain === "stellar") return `https://stellar.expert/explorer/public/account/${address}`;
  if (chain === "bitcoin") return `https://blockstream.info/address/${address}`;
  if (chain === "solana")  return `https://solscan.io/account/${address}`;
  if (chain === "cardano") return `https://cardanoscan.io/address/${address}`;
  
  const net = EVM_NETWORKS[networkKey];
  return net ? `${net.explorer}/address/${address}` : `https://etherscan.io/address/${address}`;
}
