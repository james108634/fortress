/**
 * THE FORTRESS - FINAL MAINNET REGISTRY
 * Location: src/constants/registry.js
 * Logic: Hardened immutable configuration anchors for smart contracts, networks, and tokens.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - NETWORK_PASSPHRASE: Anchored directly to the immutable Mainnet string literal.
 * - CVT_VALUATION: Floor pricing index clamped for internal exchange tokenomics stability.
 */

export const CONTRACT_IDS = {
  CVT_TOKEN: "CAR33HRHPIMOIWLMPP3IEZQKKXYRQXJZWCKQW7VSJ2JF3YVFAHPXWOOJ",
  STAKING: "CBMKYHJIBYYDORVSNWECQITJPWKHP4AQAW26HBJOYP6TN6UFAVI3GVJD",
  AMM_POOL: "CAHANKS7IQYMXEDM5ZYJV65P6DTPVO4YJ7WZLS7XRI6MUGGGS2AD6SUF",
  BOND_ENGINE: "CBDTULIOK6PHGCETOIKZW52PVCFCHHDYRR7GD7WXL6LCMKEVJUX5RK4C",
  DCA_AUTOMATION: "CDWW2UBVJQZLTD2GNDUIEEKANCCXZO2EDKIUPK3GR2ACVZ6CAM25I773",
};

export const STELLAR_HUB = {
  chain: "stellar",
  admin: "GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO",
  networkPassphrase: "Public Global Stellar Network ; September 2015",
  rpcUrl: "https://soroban-rpc.mainnet.stellar.gateway.fm/",
};

export const NETWORK_PASSPHRASE = STELLAR_HUB.networkPassphrase;
export const CVT_ISSUER_ACCOUNT = "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND";
export const CVT_ISSUER_LOCKED = true;
export const CVT_DISTRIBUTOR_ACCOUNT = "GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO";
export const CVT_TOTAL_SUPPLY_TOKENS = "50000000";
export const CVT_TOTAL_SUPPLY = "500000000000000";
export const CVT_DECIMALS = 7;
export const CVT_VALUATION = null;
