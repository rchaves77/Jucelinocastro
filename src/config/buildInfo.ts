import {
  LAST_UPDATE_FORMATTED,
  BUILD_YEAR,
  APP_VERSION,
} from 'virtual:system-build-info';

export type UpdateScale = 'major' | 'minor' | 'patch';

export interface SystemReleaseEntry {
  version: string;
  scale: UpdateScale;
  summary: string;
}

export const SYSTEM_VERSION: string = APP_VERSION || __APP_VERSION__ || '2.6.0';
export const LAST_SYSTEM_UPDATE: string = LAST_UPDATE_FORMATTED || __APP_LAST_UPDATE__;
export const SYSTEM_VERSION_YEAR: string = BUILD_YEAR || __APP_VERSION_YEAR__ || String(new Date().getFullYear());
export const SYSTEM_AUTHOR = 'Rômulo Chaves - @Cliente_Box';

export const UPDATE_SCALE_META: Record<
  UpdateScale,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  major: {
    label: 'Grande atualização',
    shortLabel: 'Grande',
    badgeClass:
      'bg-violet-600/15 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-600/30 dark:border-violet-500/35',
  },
  minor: {
    label: 'Nova melhoria',
    shortLabel: 'Melhoria',
    badgeClass:
      'bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/35',
  },
  patch: {
    label: 'Ajuste pequeno',
    shortLabel: 'Ajuste',
    badgeClass:
      'bg-sky-600/15 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border-sky-600/30 dark:border-sky-500/35',
  },
};

export const SYSTEM_CHANGELOG: SystemReleaseEntry[] = [
  {
    version: '2.6.0',
    scale: 'minor',
    summary: 'Sincronização em nuvem corrigida na agenda, equipe, evoluções, exames e módulos extras',
  },
  {
    version: '2.5.3',
    scale: 'patch',
    summary: 'Correção da Auditoria, ferramentas do menu, modo claro nos modais e cache local',
  },
  {
    version: '2.5.2',
    scale: 'patch',
    summary: 'Ajuste do modo claro suave no Agendamento Online e Chat Interno',
  },
  {
    version: '2.5.1',
    scale: 'patch',
    summary: 'Ajuste do modo claro suave no seletor de foto do paciente',
  },
  {
    version: '2.5.0',
    scale: 'minor',
    summary: 'Rotas próprias para cada página interna sem voltar para a home ao atualizar',
  },
  {
    version: '2.4.2',
    scale: 'patch',
    summary: 'Menu lateral recolhível em barra compacta de ícones no desktop',
  },
  {
    version: '2.4.1',
    scale: 'patch',
    summary: 'Data/hora real de atualização e controle de versões no menu',
  },
  {
    version: '2.4.0',
    scale: 'minor',
    summary: 'Tema claro suave no topo e experiência mobile para agendamentos',
  },
  {
    version: '2.3.0',
    scale: 'minor',
    summary: 'Endereço no prontuário/agenda, troca permanente de senha e avatares',
  },
  {
    version: '2.0.0',
    scale: 'major',
    summary: 'Sistema clínico completo com agenda, prontuários e sincronização em nuvem',
  },
];

export const CURRENT_RELEASE: SystemReleaseEntry =
  SYSTEM_CHANGELOG.find((entry) => entry.version === SYSTEM_VERSION) || {
    version: SYSTEM_VERSION,
    scale: SYSTEM_VERSION.endsWith('.0.0')
      ? 'major'
      : SYSTEM_VERSION.endsWith('.0')
      ? 'minor'
      : 'patch',
    summary: 'Atualização do sistema',
  };
