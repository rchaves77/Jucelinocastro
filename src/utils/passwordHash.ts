const PBKDF2_PREFIX = 'pbkdf2_sha256';
const PBKDF2_ITERATIONS = 100000;
const KEY_LENGTH_BITS = 256;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function isHashedPassword(stored?: string | null): boolean {
  return Boolean(stored && stored.startsWith(`${PBKDF2_PREFIX}$`));
}

export async function hashPassword(plainPassword: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API indisponível neste navegador.');
  }

  const salt = new Uint8Array(16);
  globalThis.crypto.getRandomValues(salt);

  const encoder = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(plainPassword),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    KEY_LENGTH_BITS
  );

  const hashHex = bytesToHex(new Uint8Array(derivedBits));
  return `${PBKDF2_PREFIX}$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${hashHex}`;
}

export async function verifyPassword(plainPassword: string, storedPassword?: string | null): Promise<boolean> {
  const target = storedPassword || '123';

  if (!isHashedPassword(target)) {
    return timingSafeEqual(plainPassword, target);
  }

  if (!globalThis.crypto?.subtle) {
    return false;
  }

  const parts = target.split('$');
  if (parts.length !== 4) return false;

  const [, iterationsStr, saltHex, expectedHashHex] = parts;
  const iterations = Number(iterationsStr);
  if (!Number.isFinite(iterations) || iterations < 1000 || !saltHex || !expectedHashHex) {
    return false;
  }

  try {
    const salt = hexToBytes(saltHex);
    const encoder = new TextEncoder();
    const baseKey = await globalThis.crypto.subtle.importKey(
      'raw',
      encoder.encode(plainPassword),
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const derivedBits = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations,
        hash: 'SHA-256',
      },
      baseKey,
      KEY_LENGTH_BITS
    );

    const computedHex = bytesToHex(new Uint8Array(derivedBits));
    return timingSafeEqual(computedHex, expectedHashHex);
  } catch {
    return false;
  }
}
