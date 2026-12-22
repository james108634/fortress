/**
 * THE FORTRESS - CONFIGURATION PARAMS
 * Location: src/constants/config.js
 * Logic: Production parameter registry for smart contracts, asset hashes, and network contexts.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening:
 * - ENVIRONMENT LOCK: Implements Vite build-time env injection to bypass client-side overrides.
 * - NETWORK PASSPHRASE: Locked to the strict, immutable string literal required for Mainnet routing.
 */

export const appParams = {
    // Stellar Mainnet Contract ID
    contractId: import.meta.env.VITE_STAKING_CONTRACT_ID,
    
    // CVT Asset ID
    cvtAssetId: import.meta.env.VITE_CVT_ASSET_ID,
    
    // Network Passphrase (Immutable)
    network: "Public Global Stellar Network ; September 2015",
    hubChain: "stellar",
    contractAdmin: "GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO",
    cvtIssuerAccount: "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND",
    cvtIssuerLocked: true,
    cvtDistributorAccount: "GANR2DZNIR5R7R7QGLSLCOM4MLJWNOA7UAJ3YXBTMOYK3WGSBDKFLAIO",
    cvtTotalSupplyTokens: "50000000",
    cvtTotalSupplyBaseUnits: "500000000000000",
    
    // RPC Endpoints
    rpcUrl: import.meta.env.VITE_SOROBAN_RPC_URL || "https://soroban-rpc.mainnet.stellar.gateway.fm/",
    horizonUrl: "https://horizon.stellar.org",
    
    // Metadata
    version: "1.0.0-PROD"
};
