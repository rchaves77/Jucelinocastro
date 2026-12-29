import type { Patient } from '../types';

export const MALE_AUTO_AVATARS: string[] = Array.from(
  { length: 30 },
  (_, index) => `https://randomuser.me/api/portraits/men/${index + 1}.jpg`
);

export const FEMALE_AUTO_AVATARS: string[] = Array.from(
  { length: 30 },
  (_, index) => `https://randomuser.me/api/portraits/women/${index + 1}.jpg`
);

const LEGACY_PLACEHOLDER_PATTERNS = [
  'images.unsplash.com/photo-1534528741775-53994a69daeb',
  'images.unsplash.com/photo-1544005313-94ddf0286df2',
];

export function isLegacyPlaceholderPhoto(url?: string | null): boolean {
  if (!url || !url.trim()) return true;
  const normalized = url.trim();
  return LEGACY_PLACEHOLDER_PATTERNS.some((pattern) => normalized.includes(pattern));
}

export function isAutoAvatarPhoto(url?: string | null): boolean {
  if (!url || !url.trim()) return false;
  const normalized = url.trim();
  return (
    MALE_AUTO_AVATARS.includes(normalized) ||
    FEMALE_AUTO_AVATARS.includes(normalized)
  );
}

export function hasCustomPatientPhoto(url?: string | null): boolean {
  if (!url || !url.trim()) return false;
  return !isLegacyPlaceholderPhoto(url) && !isAutoAvatarPhoto(url);
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getAutoAvatarForGender(
  gender?: Patient['gender'] | string | null,
  seed: string = ''
): string {
  const normalizedGender = (gender || '').trim().toLowerCase();
  const safeSeed = seed.trim() || 'paciente';

  if (normalizedGender === 'masculino' || normalizedGender === 'm') {
    const idx = hashSeed(safeSeed) % MALE_AUTO_AVATARS.length;
    return MALE_AUTO_AVATARS[idx];
  }

  if (normalizedGender === 'feminino' || normalizedGender === 'f') {
    const idx = hashSeed(safeSeed) % FEMALE_AUTO_AVATARS.length;
    return FEMALE_AUTO_AVATARS[idx];
  }

  // "Outro" ou não informado: fica em branco (apenas iniciais do nome)
  return '';
}

export function resolvePatientPhotoUrl(patient: {
  id?: string;
  name?: string;
  gender?: Patient['gender'] | string | null;
  photoUrl?: string | null;
}): string {
  const trimmed = patient.photoUrl?.trim() || '';
  if (hasCustomPatientPhoto(trimmed)) {
    return trimmed;
  }

  const normalizedGender = (patient.gender || '').trim().toLowerCase();
  if (
    (normalizedGender === 'masculino' || normalizedGender === 'm') &&
    MALE_AUTO_AVATARS.includes(trimmed)
  ) {
    return trimmed;
  }
  if (
    (normalizedGender === 'feminino' || normalizedGender === 'f') &&
    FEMALE_AUTO_AVATARS.includes(trimmed)
  ) {
    return trimmed;
  }

  const seed = patient.id || patient.name || '';
  return getAutoAvatarForGender(patient.gender, seed);
}

export function getPatientInitials(name?: string | null): string {
  const cleaned = (name || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'PA';

  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const first = parts[0][0] || '';
  const last = parts[parts.length - 1][0] || '';
  return `${first}${last}`.toUpperCase();
}
