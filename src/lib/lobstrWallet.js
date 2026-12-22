import { getPublicKey, signTransaction } from '@lobstrco/signer-extension-api';

const STORAGE_KEY = 'fortress_lobstr_public_key';

function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function formatLobstrError(err, fallbackMessage) {
  if (!err) return new Error(fallbackMessage);
  if (typeof err === 'string' && err.trim()) return new Error(`LOBSTR: ${err.trim()}`);

  const parts = [];
  if (typeof err.code === 'string' || typeof err.code === 'number') parts.push(`[${err.code}]`);
  if (typeof err.message === 'string' && err.message.trim()) parts.push(err.message.trim());
  else if (typeof err.error === 'string' && err.error.trim()) parts.push(err.error.trim());
  else if (typeof err.reason === 'string' && err.reason.trim()) parts.push(err.reason.trim());

  if (parts.length > 0) return new Error(`LOBSTR: ${parts.join(' ')}`);

  try {
    const serialized = JSON.stringify(err);
    if (serialized && serialized !== '{}') return new Error(`LOBSTR: ${serialized}`);
  } catch {
    // Ignore non-serializable errors
  }

  return new Error(fallbackMessage);
}

export function getSavedLobstrPublicKey() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function clearSavedLobstrPublicKey() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function connectLobstrWallet() {
  console.log('[LOBSTR] Requesting public key from LOBSTR Signer Extension...');

  let rawKey;
  try {
    rawKey = await withTimeout(
      getPublicKey(),
      15000,
      'LOBSTR Signer Extension did not respond within 15 seconds. Click the LOBSTR icon in your Edge toolbar to make sure it is unlocked and paired.'
    );
    console.log('[LOBSTR] getPublicKey() resolved:', rawKey);
  } catch (err) {
    console.error('[LOBSTR] getPublicKey() failed:', err);
    throw formatLobstrError(err, 'LOBSTR rejected or failed getPublicKey().');
  }

  const publicKey =
    typeof rawKey === 'string'
      ? rawKey.trim()
      : rawKey && typeof rawKey.publicKey === 'string'
        ? rawKey.publicKey.trim()
        : '';

  if (!publicKey) {
    throw new Error('LOBSTR did not return a Stellar public account address.');
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, publicKey);
  } catch {
    // Ignore storage errors
  }

  return { publicKey };
}

export async function signWithLobstr(unsignedXdr) {
  if (typeof unsignedXdr !== 'string' || !unsignedXdr.trim()) {
    throw new Error('Missing unsigned transaction XDR to sign with LOBSTR.');
  }

  console.log('[LOBSTR] Requesting transaction signature...');

  let rawSigned;
  try {
    rawSigned = await signTransaction(unsignedXdr);
    console.log('[LOBSTR] signTransaction() resolved.');
  } catch (err) {
    console.error('[LOBSTR] signTransaction() failed:', err);
    throw formatLobstrError(err, 'LOBSTR rejected or failed signTransaction().');
  }

  const signedXdr =
    typeof rawSigned === 'string'
      ? rawSigned.trim()
      : rawSigned && typeof rawSigned.signedXdr === 'string'
        ? rawSigned.signedXdr.trim()
        : rawSigned && typeof rawSigned.xdr === 'string'
          ? rawSigned.xdr.trim()
          : '';

  if (!signedXdr) {
    throw new Error('LOBSTR did not return a signed transaction XDR.');
  }

  return signedXdr;
}
