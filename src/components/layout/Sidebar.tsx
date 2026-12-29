import React, { useState } from 'react';
import { ClinicLogo } from '../common/ClinicLogo';
import { LAST_SYSTEM_UPDATE, SYSTEM_AUTHOR, SYSTEM_VERSION_YEAR } from '../../config/buildInfo';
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
            ? 'translate-x-0 lg:w-64 lg:opacity-100'
            : '-translate-x-full lg:translate-x-0 lg:w-0 lg:min-w-0 lg:overflow-hidden lg:border-r-0 lg:opacity-0 lg:pointer-events-none'
        }`}
        aria-hidden={!isOpen}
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
        <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
                  className={`w-full min-h-[44px] lg:min-h-0 flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-md shadow-emerald-600/20 dark:shadow-emerald-500/20 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-[#E2E9F0] dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? 'text-white dark:text-slate-950' : 'text-slate-500 dark:text-slate-300'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        isActive
                          ? 'bg-white/25 dark:bg-slate-950/20 text-white dark:text-slate-950'
                          : 'bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/40'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {item.highlight && !isActive && (
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400 animate-pulse" />
                  )}
                </button>
              );
            })}

          {/* Separator & Tools Section */}
          <div className="pt-4 pb-1 px-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-t border-slate-300/80 dark:border-slate-800 mt-3">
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

          {/* Validator Menu Item */}
          {showValidator && onOpenValidationModal && (
            <button
              onClick={() => {
                onOpenValidationModal();
                if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
              }}
              className="w-full min-h-[42px] flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-600/10 dark:bg-emerald-500/10 border border-emerald-600/30 dark:border-emerald-500/30 hover:bg-emerald-600/20 dark:hover:bg-emerald-500/20 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <FileCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <span>Validar Declaração</span>
              </div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                QR
              </span>
            </button>
          )}

          {/* Quick Tools Buttons */}
          <div className="grid grid-cols-2 gap-1.5 pt-2">
            {onOpenPendingApprovals && (
              <button
                onClick={() => {
                  onOpenPendingApprovals();
                  if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                className="flex min-h-[40px] items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="truncate">Aprovações</span>
                {pendingCount > 0 && (
                  <span className="bg-amber-500 text-slate-950 font-bold px-1 rounded-full text-[9px]">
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
                className="flex min-h-[40px] items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="truncate">Disparador</span>
              </button>
            )}

            {onOpenAuditLog && userRole === 'admin' && (
              <button
                onClick={() => {
                  onOpenAuditLog();
                  if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                className="flex min-h-[40px] items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className="truncate">Auditoria</span>
              </button>
            )}

            {onOpenGoogleReview && (
              <button
                onClick={() => {
                  onOpenGoogleReview();
                  if (onClose && typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                className="flex min-h-[40px] items-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold bg-[#E5EBF1] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
              >
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                <span className="truncate">Google</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer / Branding */}
        <div className="p-3 m-2 rounded-2xl bg-[#E5EBF1] dark:bg-slate-950 border border-slate-300/90 dark:border-slate-800 text-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <ClinicLogo variant="sidebar" />
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 dark:bg-emerald-500/15 border border-emerald-600/25 dark:border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Online
            </span>
          </div>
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
              Jucelino Castro Fisioterapia • v{SYSTEM_VERSION_YEAR}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
