/**
 * THE FORTRESS - PRODUCTION STELLAR SUBMISSION ENGINE
 * Location: src/lib/stellarSubmission.js
 * Logic: Stateless XDR submission and status polling over Horizon endpoints.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Standardized for Public Mainnet (September 2015).
 * - Implemented advanced error parsing for Stellar "Result Codes".
 * - Added a Ledger-Wait helper to synchronize UI state with on-chain finality.
 */

export const HORIZON = "https://horizon.stellar.org";
export const NETWORK_PASSPHRASE = "September 2015";

/**
 * PRODUCTION HARDENED: Submit a signed XDR to the Public Mainnet.
 */
export async function submitTransaction(signedXdr) {
  if (typeof signedXdr !== "string" || !signedXdr.trim()) {
    throw new Error("A signed Stellar transaction is required.");
  }
  const body = new URLSearchParams({ tx: signedXdr.trim() });
  try {
    const res = await fetch(`${HORIZON}/transactions`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(30000),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      // Hardened Error Parsing: Extracting specific Stellar result codes (tx_failed, op_underfunded, etc.)
      const resultCodes = data?.extras?.result_codes;
      let errorMessage = data?.title || "Transaction Submission Failed";
      
      if (resultCodes) {
        const codes = [resultCodes.transaction, ...(resultCodes.operations || [])].filter(Boolean);
        errorMessage = `Stellar Error: ${codes.join(' | ')}`;
      }
      
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    console.error("The Fortress | Submission Error:", error.message);
    throw error;
  }
}

/**
 * LEDGER SYNC: Polls for transaction finality. 
 * Use this after submission to ensure 'The Fortress' UI reflects true ledger state.
 */
export async function waitForTransaction(hash, maxRetries = 10) {
  let retries = 0;
  while (retries < maxRetries) {
    try {
      const res = await fetch(`${HORIZON}/transactions/${hash}`);
      if (res.ok) return await res.json();
    } catch (e) {
      // Transaction not indexed yet
    }
    retries++;
    await new Promise(r => setTimeout(r, 2000)); // Wait 2s for next ledger close
  }
  throw new Error("Transaction timeout: Check Stellar.Expert for status.");
}
