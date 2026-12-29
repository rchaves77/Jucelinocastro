import React, { useState } from 'react';
import { ClinicLogo } from '../common/ClinicLogo';
import {
  LAST_SYSTEM_UPDATE,
  SYSTEM_AUTHOR,
  SYSTEM_VERSION,
  SYSTEM_CHANGELOG,
  CURRENT_RELEASE,
  UPDATE_SCALE_META,
} from '../../config/buildInfo';
import {
  Calendar,
  Users,
  BarChart3,
  Globe,
  LayoutDashboard,
  MessageSquare,
  Sparkles,
  Shield,
  ShieldCheck,
  Eye,
  EyeOff,
  UserCheck,
  MessageCircle,
  Star,
  FileCheck,
  X,
  ListTodo,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'agenda'
  | 'pacientes'
  | 'tarefas'
  | 'analytics'
  | 'online-booking'
  | 'chat'
  | 'equipe';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  userRole: string;
  isOpen?: boolean;
  onClose?: () => void;
  onOpenValidationModal?: () => void;
  onOpenPendingApprovals?: () => void;
  onOpenAuditLog?: () => void;
  onOpenWhatsAppDispatch?: () => void;
  onOpenGoogleReview?: () => void;
  onOpenSupabaseModal?: () => void;
  pendingCount?: number;
  pendingTasksCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  userRole,
  isOpen = false,
  onClose,
  onOpenValidationModal,
  onOpenPendingApprovals,
  onOpenAuditLog,
  onOpenWhatsAppDispatch,
  onOpenGoogleReview,
  pendingCount = 0,
  pendingTasksCount = 0,
}) => {
  const [showValidator, setShowValidator] = useState(() => {
    return localStorage.getItem('jc_show_validator') !== 'false';
  });
  const [showChangelog, setShowChangelog] = useState(false);

  const currentScaleMeta = UPDATE_SCALE_META[CURRENT_RELEASE.scale];

  const toggleValidator = () => {
    const nextState = !showValidator;
    setShowValidator(nextState);
    localStorage.setItem('jc_show_validator', String(nextState));
  };

  const handleSelectTab = (tab: ActiveTab) => {
    onTabChange(tab);
    if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose();
    }
  };

  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Painel Principal',
      icon: LayoutDashboard,
      roles: ['admin', 'physio', 'secretary'],
    },
    {
      id: 'agenda' as ActiveTab,
      label: 'Agenda & Horários',
      icon: Calendar,
      roles: ['admin', 'physio', 'secretary'],
      badge: 'Hoje',
    },
    {
      id: 'pacientes' as ActiveTab,
      label: 'Pacientes & Prontuários',
      icon: Users,
      roles: ['admin', 'physio', 'secretary'],
    },
    {
      id: 'tarefas' as ActiveTab,
      label: 'Tarefas & Lembretes',
      icon: ListTodo,
      roles: ['admin', 'physio', 'secretary'],
      badge: pendingTasksCount > 0 ? `${pendingTasksCount}` : undefined,
    },
    {
      id: 'equipe' as ActiveTab,
      label: 'Gestão de Equipe & Perfis',
      icon: ShieldCheck,
      roles: ['admin', 'secretary'],
    },
    {
      id: 'analytics' as ActiveTab,
      label: 'Analytics & Relatórios',
      icon: BarChart3,
      roles: ['admin'],
    },
    {
      id: 'chat' as ActiveTab,
      label: 'Chat Interno',
      icon: MessageSquare,
      roles: ['admin', 'physio', 'secretary'],
    },
    {
      id: 'online-booking' as ActiveTab,
      label: 'Agendamento Online',
      icon: Globe,
      roles: ['admin', 'physio', 'secretary'],
      highlight: true,
    },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-sm lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 shrink-0 bg-[#F1F5F8] dark:bg-slate-900 text-slate-800 dark:text-slate-200 flex flex-col border-r border-slate-300/90 dark:border-slate-800 select-none shadow-2xl transition-all duration-300 ease-in-out lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:shadow-none ${
          isOpen
            ? 'translate-x-0 lg:w-64'
            : '-translate-x-full lg:translate-x-0 lg:w-[72px]'
        }`}
      >
        {/* Mobile Close Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-300/80 dark:border-slate-800 lg:hidden bg-[#E5EBF1] dark:bg-slate-950/60">
          <ClinicLogo variant="sidebar" />
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F9FB] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="Fechar Menu"
            aria-label="Fechar Menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div
          className={`flex-1 py-4 space-y-1.5 overflow-y-auto overflow-x-hidden ${
            isOpen ? 'px-3' : 'px-3 lg:px-2'
          }`}
        >
          <div
            className={`px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${
              !isOpen ? 'lg:hidden' : ''
            }`}
          >
            Navegação Clínica
          </div>

          {navItems
            .filter((item) => item.roles.includes(userRole))
            .map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleSelectTab(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`relative w-full min-h-[44px] lg:min-h-0 flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    !isOpen ? 'lg:w-11 lg:h-11 lg:mx-auto lg:justify-center lg:px-0 lg:py-0' : ''
                  } ${
                    isActive
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-md shadow-emerald-600/20 dark:shadow-emerald-500/20 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-[#E2E9F0] dark:hover:bg-slate-800'
                  }`}
                >
                  <div className={`flex items-center gap-3 ${!isOpen ? 'lg:gap-0' : ''}`}>
                    <Icon
                      className={`h-4 w-4 shrink-0 ${!isOpen ? 'lg:h-[18px] lg:w-[18px]' : ''} ${
                        isActive ? 'text-white dark:text-slate-950' : 'text-slate-500 dark:text-slate-300'
                      }`}
                    />
                    <span className={`truncate ${!isOpen ? 'lg:hidden' : ''}`}>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${
                        !isOpen ? 'lg:hidden' : ''
                      } ${
                        isActive
                          ? 'bg-white/25 dark:bg-slate-950/20 text-white dark:text-slate-950'
                          : 'bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/40'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {/* Compact count indicator when collapsed on desktop */}
                  {!isOpen && item.badge && item.badge !== 'Hoje' && (
                    <span className="hidden lg:flex absolute -top-1 -right-1 h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 dark:bg-emerald-400 px-1 text-[9px] font-extrabold text-white dark:text-slate-950 shadow">
                      {item.badge}
                    </span>
                  )}

                  {item.highlight && !isActive && (
                    <>
                      <Sparkles
                        className={`h-3.5 w-3.5 text-amber-500 dark:text-amber-400 animate-pulse shrink-0 ${
                          !isOpen ? 'lg:hidden' : ''
                        }`}
                      />
                      {!isOpen && (
                        <span className="hidden lg:block absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-400" />
                      )}
                    </>
                  )}
                </button>
              );
            })}

          {/* Separator & Tools Section */}
          <div
            className={`pt-4 pb-1 px-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-t border-slate-300/80 dark:border-slate-800 mt-3 ${
              !isOpen ? 'lg:hidden' : ''
            }`}
          >
            <span>Ferramentas & Ações</span>
            <button
              onClick={toggleValidator}
              className="text-[10px] text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 normal-case font-medium transition-colors cursor-pointer"
              title={showValidator ? 'Ocultar Validador do Menu' : 'Exibir Validador no Menu'}
            >
              {showValidator ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              <span>{showValidator ? 'Ocultar' : 'Mostrar'}</span>
            </button>
          </div>

          {!isOpen && (
            <div className="hidden lg:block my-2.5 mx-2 border-t border-slate-300/80 dark:border-slate-800" />
          )}

          {/* Validator Menu Item */}
          {showValidator && onOpenValidationModal && (
            <button
              onClick={() => {
                onOpenValidationModal();
                if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
              }}
              title="Validar Declaração (QR)"
              aria-label="Validar Declaração (QR)"
              className={`w-full min-h-[42px] lg:min-h-0 flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-600/10 dark:bg-emerald-500/10 border border-emerald-600/30 dark:border-emerald-500/30 hover:bg-emerald-600/20 dark:hover:bg-emerald-500/20 transition-all cursor-pointer ${
                !isOpen ? 'lg:w-11 lg:h-11 lg:mx-auto lg:justify-center lg:px-0 lg:py-0' : ''
              }`}
            >
              <div className={`flex items-center gap-2.5 ${!isOpen ? 'lg:gap-0' : ''}`}>
                <FileCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className={!isOpen ? 'lg:hidden' : ''}>Validar Declaração</span>
              </div>
              <span
                className={`text-[10px] text-emerald-700 dark:text-emerald-300 font-mono font-bold ${
                  !isOpen ? 'lg:hidden' : ''
                }`}
              >
                QR
              </span>
            </button>
          )}

          {/* Quick Tools Buttons */}
          <div
            className={`pt-2 ${
              isOpen
                ? 'grid grid-cols-2 gap-1.5'
                : 'grid grid-cols-2 gap-1.5 lg:flex lg:flex-col lg:items-center lg:gap-1.5'
            }`}
          >
            {onOpenPendingApprovals && (
              <button
                onClick={() => {
                  onOpenPendingApprovals();
                  if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                title={pendingCount > 0 ? `Aprovações (${pendingCount})` : 'Aprovações'}
                aria-label="Aprovações"
                className={`relative flex min-h-[40px] lg:min-h-0 items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer ${
                  !isOpen ? 'lg:w-11 lg:h-11 lg:justify-center lg:p-0' : ''
                }`}
              >
                <UserCheck className="h-4 w-4 lg:h-4 lg:w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className={`truncate ${!isOpen ? 'lg:hidden' : ''}`}>Aprovações</span>
                {pendingCount > 0 && (
                  <span
                    className={`bg-amber-500 text-slate-950 font-bold px-1 rounded-full text-[9px] ${
                      !isOpen
                        ? 'lg:absolute lg:-top-1 lg:-right-1 lg:min-w-[16px] lg:h-4 lg:flex lg:items-center lg:justify-center'
                        : ''
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            )}

            {onOpenWhatsAppDispatch && (
              <button
                onClick={() => {
                  onOpenWhatsAppDispatch();
                  if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                title="Disparador WhatsApp"
                aria-label="Disparador WhatsApp"
                className={`flex min-h-[40px] lg:min-h-0 items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer ${
                  !isOpen ? 'lg:w-11 lg:h-11 lg:justify-center lg:p-0' : ''
                }`}
              >
                <MessageCircle className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className={`truncate ${!isOpen ? 'lg:hidden' : ''}`}>Disparador</span>
              </button>
            )}

            {onOpenAuditLog && userRole === 'admin' && (
              <button
                onClick={() => {
                  onOpenAuditLog();
                  if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                title="Auditoria do Sistema"
                aria-label="Auditoria do Sistema"
                className={`flex min-h-[40px] lg:min-h-0 items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer ${
                  !isOpen ? 'lg:w-11 lg:h-11 lg:justify-center lg:p-0' : ''
                }`}
              >
                <Shield className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className={`truncate ${!isOpen ? 'lg:hidden' : ''}`}>Auditoria</span>
              </button>
            )}

            {onOpenGoogleReview && (
              <button
                onClick={() => {
                  onOpenGoogleReview();
                  if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                title="Avaliações Google"
                aria-label="Avaliações Google"
                className={`flex min-h-[40px] lg:min-h-0 items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer ${
                  !isOpen ? 'lg:w-11 lg:h-11 lg:justify-center lg:p-0' : ''
                }`}
              >
                <Star className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                <span className={`truncate ${!isOpen ? 'lg:hidden' : ''}`}>Google</span>
              </button>
            )}
          </div>
        </div>

        {/* Compact Footer on Desktop Rail (collapsed) */}
        {!isOpen && (
          <div
            className="hidden lg:flex flex-col items-center justify-center py-3 px-1.5 border-t border-slate-300/80 dark:border-slate-800 gap-1"
            title={`Jucelino Castro Fisioterapia • v${SYSTEM_VERSION} (${currentScaleMeta.label}) • Atualizado em ${LAST_SYSTEM_UPDATE}`}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] font-mono font-bold text-slate-500 dark:text-slate-400">
              v{SYSTEM_VERSION}
            </span>
          </div>
        )}

        {/* Full Footer / Branding (expanded) */}
        <div
          className={`p-3 m-2 rounded-2xl bg-[#E5EBF1] dark:bg-slate-950 border border-slate-300/90 dark:border-slate-800 text-xs space-y-2.5 ${
            !isOpen ? 'lg:hidden' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <ClinicLogo variant="sidebar" />
            <button
              type="button"
              onClick={() => setShowChangelog((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition-colors cursor-pointer shrink-0 ${currentScaleMeta.badgeClass}`}
              title={`${currentScaleMeta.label} — Clique para ver histórico de versões`}
            >
              <span className="font-mono">v{SYSTEM_VERSION}</span>
              <span>• {currentScaleMeta.shortLabel}</span>
              {showChangelog ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          </div>

          {showChangelog && (
            <div className="rounded-xl bg-[#F1F5F8] dark:bg-slate-900 border border-slate-300/80 dark:border-slate-800 p-2.5 space-y-2 text-[10px]">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 border-b border-slate-300/70 dark:border-slate-800 pb-1.5">
                <span>Histórico de Versões</span>
                <span>X.Y.Z</span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                {SYSTEM_CHANGELOG.map((rel) => {
                  const meta = UPDATE_SCALE_META[rel.scale];
                  return (
                    <div key={rel.version} className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          v{rel.version}
                        </span>
                        <span
                          className={`rounded-full border px-1.5 py-0 text-[9px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.shortLabel}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-snug">
                        {rel.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="pt-1.5 border-t border-slate-300/70 dark:border-slate-800 text-[9px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300">X</strong>.0.0 Grande • 0.
                <strong className="text-slate-700 dark:text-slate-300">Y</strong>.0 Melhoria • 0.0.
                <strong className="text-slate-700 dark:text-slate-300">Z</strong> Ajuste
              </div>
            </div>
          )}

          <div className="text-[11px] font-medium border-t border-slate-300/80 dark:border-slate-800 pt-2 space-y-1.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
                Última atualização
              </span>
              <span className="text-emerald-700 dark:text-emerald-300 font-mono font-semibold tabular-nums whitespace-nowrap">
                {LAST_SYSTEM_UPDATE}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 pt-0.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
                Feito por
              </span>
              <span className="text-emerald-700 dark:text-emerald-300 font-bold truncate">
                {SYSTEM_AUTHOR}
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-300/60 dark:border-slate-800/70 text-[10px] text-slate-500 dark:text-slate-400 text-center font-medium">
              Jucelino Castro Fisioterapia • v{SYSTEM_VERSION}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
