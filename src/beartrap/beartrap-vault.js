import { Keypair, TransactionBuilder, Networks } from '@stellar/stellar-sdk';

const VAULT_STORAGE_PREFIX = 'fortress.beartrap.vault.v1:';
const activeWrappingKeys = new Map();

async function getStorageKey(userKey) {
  const normalized = String(userKey || '').trim().toLowerCase();
  if (!normalized) throw new Error('A Fortress account is required for this BearTrap vault.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized));
  const suffix = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return VAULT_STORAGE_PREFIX + suffix;
}

async function deriveWrappingKey(passphrase, saltBytes) {
  if (typeof passphrase !== 'string' || passphrase.length < 12) {
    throw new Error('Enter the Fortress password used to protect this BearTrap wallet.');
  }

  const baseKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations: 310000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

function readVault(storageKey) {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;
  const record = JSON.parse(raw);
  if (record.version !== 1 || typeof record.publicKey !== 'string' || !Array.isArray(record.ciphertext)) {
    throw new Error('The local BearTrap vault record is invalid.');
  }
  return record;
}

async function decryptSecret(record, wrappingKey) {
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(record.iv) },
    wrappingKey,
    new Uint8Array(record.ciphertext)
  );
  return new Uint8Array(decrypted);
}

export async function provisionBearTrapWallet({ passphrase, existingSecret = null, userKey }) {
  const storageKey = await getStorageKey(userKey);
  const keypair = existingSecret
    ? Keypair.fromSecret(existingSecret.trim())
    : Keypair.random();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const wrappingKey = await deriveWrappingKey(passphrase, salt);
  const secretBytes = new TextEncoder().encode(keypair.secret());

  let ciphertext;
  try {
    ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, wrappingKey, secretBytes);
  } finally {
    secretBytes.fill(0);
  }

  const publicKey = keypair.publicKey();
  const record = {
    version: 1,
    publicKey,
    chains: { 'stellar-mainnet': publicKey },
    salt: Array.from(salt),
    iv: Array.from(iv),
    ciphertext: Array.from(new Uint8Array(ciphertext)),
    createdAt: new Date().toISOString()
  };

  localStorage.setItem(storageKey, JSON.stringify(record));
  activeWrappingKeys.set(storageKey, wrappingKey);

  return {
    publicKey: record.publicKey,
    chains: record.chains,
    createdAt: record.createdAt
  };
}

export async function getBearTrapPublicProfile(userKey) {
  const storageKey = await getStorageKey(userKey);
  const record = readVault(storageKey);
  if (!record) return null;
  return {
    publicKey: record.publicKey,
    chains: record.chains || { 'stellar-mainnet': record.publicKey },
    createdAt: record.createdAt
  };
}

export async function unlockBearTrapSession(passphrase, userKey) {
  const storageKey = await getStorageKey(userKey);
  const record = readVault(storageKey);
  if (!record) return false;

  const wrappingKey = await deriveWrappingKey(passphrase, new Uint8Array(record.salt));
  const secretBytes = await decryptSecret(record, wrappingKey);
  try {
    const keypair = Keypair.fromSecret(new TextDecoder().decode(secretBytes));
    if (keypair.publicKey() !== record.publicKey) {
      throw new Error('The entered password does not unlock this BearTrap wallet.');
    }
  } finally {
    secretBytes.fill(0);
  }

  activeWrappingKeys.set(storageKey, wrappingKey);
  return true;
}

export async function isBearTrapSessionUnlocked(userKey) {
  return activeWrappingKeys.has(await getStorageKey(userKey));
}

async function unlockEphemeralKeypair(userKey) {
  const storageKey = await getStorageKey(userKey);
  const wrappingKey = activeWrappingKeys.get(storageKey);
  if (!wrappingKey) {
    throw new Error('BearTrap is locked. Sign in again with the Fortress password to enable local signing.');
  }

  const record = readVault(storageKey);
  if (!record) throw new Error('No local BearTrap vault is provisioned for this Fortress account.');
  const secretBytes = await decryptSecret(record, wrappingKey);
  try {
    return Keypair.fromSecret(new TextDecoder().decode(secretBytes));
  } finally {
    secretBytes.fill(0);
  }
}

export function createBearTrapSigner(userKey, networkPassphrase = Networks.PUBLIC) {
  async function signTransaction(unsignedXdr, options = {}) {
    if (typeof unsignedXdr !== 'string' || !unsignedXdr.trim()) {
      throw new Error('BearTrap signing requires an unsigned Stellar transaction XDR.');
    }

    const keypair = await unlockEphemeralKeypair(userKey);
    const network = options.networkPassphrase || networkPassphrase;
    const transaction = TransactionBuilder.fromXDR(unsignedXdr.trim(), network);
    if (transaction.source && transaction.source !== keypair.publicKey()) {
      throw new Error('The transaction source does not match this BearTrap wallet address.');
    }
    transaction.sign(keypair);
    const signedXdr = transaction.toXDR();

    return {
      signedXdr,
      hash: transaction.hash().toString('hex'),
      signer: keypair.publicKey()
    };
  }

  return {
    signTransaction,
    signerFn: async (unsignedEnvelope) => {
      const unsignedXdr = typeof unsignedEnvelope === 'string'
        ? unsignedEnvelope
        : unsignedEnvelope?.xdr || unsignedEnvelope?.unsignedXdr;
      const result = await signTransaction(unsignedXdr);
      return {
        signedEnvelopeXdr: result.signedXdr,
        signedXdr: result.signedXdr,
        hash: result.hash,
        signer: result.signer
      };
    }
  };
}

export async function clearBearTrapSession({ userKey, wipe = false } = {}) {
  if (!userKey) {
    activeWrappingKeys.clear();
    return;
  }
  const storageKey = await getStorageKey(userKey);
  activeWrappingKeys.delete(storageKey);
  if (wipe) localStorage.removeItem(storageKey);
}
