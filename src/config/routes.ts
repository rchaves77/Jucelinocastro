import { ActiveTab } from '../components/layout/Sidebar';

export const AUTH_SESSION_STORAGE_KEY = 'jc_auth_session';

export const TAB_TO_PATH: Record<ActiveTab, string> = {
  dashboard: '/sistema/painel',
  agenda: '/sistema/agenda',
  pacientes: '/sistema/pacientes',
  tarefas: '/sistema/tarefas',
  equipe: '/sistema/equipe',
  analytics: '/sistema/analytics',
  chat: '/sistema/chat',
  'online-booking': '/sistema/agendamento-online',
};

const PATH_TO_TAB: Record<string, ActiveTab> = {
  '/sistema': 'dashboard',
  '/sistema/painel': 'dashboard',
  '/sistema/dashboard': 'dashboard',
  '/sistema/agenda': 'agenda',
  '/sistema/pacientes': 'pacientes',
  '/sistema/tarefas': 'tarefas',
  '/sistema/equipe': 'equipe',
  '/sistema/analytics': 'analytics',
  '/sistema/relatorios': 'analytics',
  '/sistema/chat': 'chat',
  '/sistema/agendamento-online': 'online-booking',
  '/sistema/online-booking': 'online-booking',
};

export interface ParsedInternalRoute {
  tab: ActiveTab;
  patientId: string | null;
}

export function parseInternalRoute(pathname: string): ParsedInternalRoute | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';

  if (normalized === '/sistema') {
    return { tab: 'dashboard', patientId: null };
  }

  if (!normalized.startsWith('/sistema/')) {
    return null;
  }

  const patientMatch = normalized.match(/^\/sistema\/pacientes\/([^/]+)$/);
  if (patientMatch) {
    return {
      tab: 'pacientes',
      patientId: decodeURIComponent(patientMatch[1]),
    };
  }

  const tab = PATH_TO_TAB[normalized];
  if (tab) {
    return { tab, patientId: null };
  }

  return { tab: 'dashboard', patientId: null };
}

export function buildInternalPath(tab: ActiveTab, patientId?: string | null): string {
  if (tab === 'pacientes' && patientId) {
    return `/sistema/pacientes/${encodeURIComponent(patientId)}`;
  }
  return TAB_TO_PATH[tab] || '/sistema/painel';
}

export function readSavedSessionUserId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.userId === 'string' && parsed.userId ? parsed.userId : null;
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify({ userId }));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSavedSession(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}
