import React, { useState } from 'react';
import { ShieldCheck, RefreshCw, ChevronUp, ChevronDown, CheckCircle2, UserCheck, Clock } from 'lucide-react';
import { LAST_SYSTEM_UPDATE, SYSTEM_AUTHOR } from '../../config/buildInfo';

interface SystemUpdateBadgeProps {
  className?: string;
}

export const SystemUpdateBadge: React.FC<SystemUpdateBadgeProps> = ({ className = '' }) => {
  const [isMinimized, setIsMinimized] = useState(() => {
    const stored = localStorage.getItem('jc_update_badge_minimized');
    return stored === null ? true : stored === 'true';
  });

  const [lastUpdate, setLastUpdate] = useState(() => {
    const storedBuild = localStorage.getItem('jc_last_system_build');
    if (storedBuild !== LAST_SYSTEM_UPDATE) {
      localStorage.setItem('jc_last_system_build', LAST_SYSTEM_UPDATE);
      localStorage.setItem('jc_last_system_update', LAST_SYSTEM_UPDATE);
      return LAST_SYSTEM_UPDATE;
    }
    return localStorage.getItem('jc_last_system_update') || LAST_SYSTEM_UPDATE;
  });

  const author = SYSTEM_AUTHOR;

  const toggleMinimize = () => {
    const nextState = !isMinimized;
    setIsMinimized(nextState);
    localStorage.setItem('jc_update_badge_minimized', String(nextState));
  };

  const handleManualRefresh = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Rio_Branco',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value || '';
    const formatted = `${get('day')}/${get('month')}/${get('year')} às ${get('hour')}:${get('minute')}`;
    setLastUpdate(formatted);
    localStorage.setItem('jc_last_system_update', formatted);
  };

  return (
    <div
      className={`hidden md:block fixed bottom-3 left-3 z-40 select-none print:hidden transition-all duration-300 ease-in-out ${className}`}
      title="Status da Última Atualização do Sistema - Jucelino Castro Fisioterapia"
    >
      {isMinimized ? (
        // Minimized compact pill
        <button
          onClick={toggleMinimize}
          className="group flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700/80 bg-[#F1F5F8]/95 dark:bg-slate-950/90 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 shadow-lg backdrop-blur-md hover:border-emerald-500/60 hover:bg-[#E5EBF1] dark:hover:bg-slate-900 transition-all cursor-pointer"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="font-semibold text-[11px] text-slate-800 dark:text-slate-200">
            Atualizado: {lastUpdate}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
        </button>
      ) : (
        // Full expanded informative card
        <div className="w-72 sm:w-80 rounded-2xl border border-slate-300 dark:border-slate-700/80 bg-[#F1F5F8]/95 dark:bg-slate-950/95 p-3.5 shadow-2xl backdrop-blur-md text-slate-800 dark:text-slate-200 space-y-2.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-300/80 dark:border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-bold tracking-wide uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Sistema Atualizado
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleManualRefresh}
                className="rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                title="Sincronizar data e hora com o momento atual"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={toggleMinimize}
                className="rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                title="Minimizar indicador"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-1.5 text-xs">
            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
              <Clock className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold block">Última Atualização:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono text-[11px]">{lastUpdate}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
              <UserCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold block">Responsável / Feito por:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300 text-[11px]">{author}</span>
              </div>
            </div>
          </div>

          {/* Footer Subtitle */}
          <div className="pt-1.5 border-t border-slate-300/80 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            <span className="truncate">Jucelino Castro Fisioterapia</span>
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400/90 font-semibold shrink-0">
              <CheckCircle2 className="h-3 w-3" /> Online
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
