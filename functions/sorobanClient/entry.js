/**
 * THE FORTRESS - FINAL MAINNET REGISTRY
 * Location: src/constants/registry.ts
 * Status: Production Ready · Soroban Protocol 22
 * Grounding: Public Global Stellar Network ; September 2015
 * 
 * SECURITY ADVISORY:
 * Admin: GANR...LAIO (Multi-Sig Threshold: 20)
 * All contract logic is immutable once deployed on Mainnet.
 */

export const CONTRACT_IDS = {
  // ── 1. The Flagship Asset (Conviction) ───────────────────────────────────
  // Logic: 50M Hard Cap | Locked Issuer | Stellar Native
  CVT_TOKEN: "CBILIYDBN2U6OAQBDV2EHALCA2FX6AFK3VUYK6B3HW2QPGTHGPF5O4TH",
  
  // ── 2. The Yield Forge (Bonds) ───────────────────────────────────────────
  // Logic: Fixed yield maturation engine from the pre-funded Reward Pool.
  BOND_ENGINE: "CAR33HRHPIMOIWLMPP3IEZQKKXYRQXJZWCKQW7VSJ2JF3YVFAHPXWOOJ",
  
  // ── 3. The Liquidity Gateway (AMM) ───────────────────────────────────────
  // Logic: Proportional LP share redemption & atomic settlement.
  AMM_POOL: "CAHANKS7IQYMXEDM5ZYJV65P6DTPVO4YJ7WZLS7XRI6MUGGGS2AD6SUF",
  
  // ── 4. The Automation Protocol (DCA) ─────────────────────────────────────
  // Logic: Time-based algorithmic execution via A.L.F.R.E.D.
  DCA_AUTOMATION: "CDWW2UBVJQZLTD2GNDUIEEKANCCXZO2EDKIUPK3GR2ACVZ6CAM25I773",

  // ── 5. The Conviction Lock (Staking) ─────────────────────────────────────
  // Logic: Proof-of-Stake consensus & governance weight distribution.
  STAKING: "CCY32TDS26XUNZ5L6XN6A7P6MDUO7U6J6W6W7VSJ2JF3YVFAHPXWOOJ" 
};

// ── Network Configuration ───────────────────────────────────────────────────
// Precision: 7-decimal (Stroop) handling required for all interactions.
export const NETWORK_PASSPHRASE = "Public Global Stellar Network ; September 2015";
export const HORIZON_URL = "https://horizon.stellar.org";
export const RPC_URL = "https://soroban-rpc.stellar.org";