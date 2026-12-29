import React from 'react';
import { ViewMode } from '../hooks/useAgendaState';
import { User } from '../../../types';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Filter,
  MessageSquare,
  RotateCcw,
  Sun,
  CalendarDays,
  CalendarRange,
} from 'lucide-react';
import { getSuggestedConfirmationTargetDate } from '../../../utils/whatsappMessages';

interface AgendaHeaderProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  selectedPhysioId: string;
  onPhysioChange: (id: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  onOpenNewModal: () => void;
  onOpenWhatsAppConfirmations?: () => void;
  physios?: User[];
  totalAppointments?: number;
}

const toISO = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseISO = (iso: string) => new Date(`${iso}T00:00:00`);

export const AgendaHeader: React.FC<AgendaHeaderProps> = ({
  selectedDate,
  onDateChange,
  viewMode,
  onViewModeChange,
  selectedPhysioId,
  onPhysioChange,
  statusFilter,
  onStatusFilterChange,
  onOpenNewModal,
  onOpenWhatsAppConfirmations,
  physios = [],
  totalAppointments,
}) => {
  const dateObj = parseISO(selectedDate);
  const todayISO = toISO(new Date());

  const formattedDate = dateObj.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const isToday = selectedDate === todayISO;
  const dayOfWeek = dateObj.getDay();
  const isSunday = dayOfWeek === 0;
  const isSaturday = dayOfWeek === 6;

  const step = viewMode === 'day' ? 1 : viewMode === 'week' ? 7 : 30;

  const handlePrev = () => {
    const d = parseISO(selectedDate);
    d.setDate(d.getDate() - step);
    onDateChange(toISO(d));
  };

  const handleNext = () => {
    const d = parseISO(selectedDate);
    d.setDate(d.getDate() + step);
    onDateChange(toISO(d));
  };

  const handleToday = () => onDateChange(todayISO);

  const handleNextBusinessDay = () => {
    const d = parseISO(selectedDate);
    do {
      d.setDate(d.getDate() + 1);
    } while (d.getDay() === 0);
    onDateChange(toISO(d));
  };

  const suggestedTarget = getSuggestedConfirmationTargetDate();

  return (
    <div className="flex flex-col gap-3.5 bg-[#F1F5F8] dark:bg-slate-900 p-3.5 sm:p-5 rounded-3xl border border-slate-300/90 dark:border-slate-800 shadow-sm transition-colors">
      {/* Mobile-visible readable date banner + counter */}
      <div className="flex items-center justify-between gap-2 lg:hidden">
        <span className="text-sm font-extrabold capitalize text-slate-900 dark:text-slate-100 truncate">
          {formattedDate}
        </span>
        {typeof totalAppointments === 'number' && (
          <span className="shrink-0 inline-flex items-center rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-600/10 dark:bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
            {totalAppointments} {totalAppointments === 1 ? 'consulta' : 'consultas'}
          </span>
        )}
      </div>

      {/* Linha 1: Navegação de data + modos de visualização + ações */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Navegação de data */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
          <div className="flex items-center justify-between sm:justify-start gap-1 rounded-2xl sm:rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={handlePrev}
              className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-xl sm:rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              aria-label="Período anterior"
            >
              <ChevronLeft className="h-5 w-5 sm:h-4 sm:w-4" />
            </button>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-transparent text-sm sm:text-xs font-bold text-slate-900 dark:text-slate-200 focus:outline-none cursor-pointer px-2 text-center font-mono"
            />

            <button
              type="button"
              onClick={handleNext}
              className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-xl sm:rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              aria-label="Próximo período"
            >
              <ChevronRight className="h-5 w-5 sm:h-4 sm:w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              type="button"
              onClick={handleToday}
              disabled={isToday}
              className={`inline-flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                isToday
                  ? 'bg-[#E5EBF1] dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-300/60 dark:border-slate-800 cursor-default'
                  : 'bg-emerald-600/12 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30 hover:bg-emerald-600/20 dark:hover:bg-emerald-500/25 cursor-pointer'
              }`}
              title="Ir para hoje"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Hoje
            </button>

            <button
              type="button"
              onClick={handleNextBusinessDay}
              className="inline-flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              title="Próximo dia com atendimento"
            >
              <Sun className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Próx. dia útil</span>
            </button>
          </div>

          <span className="text-xs font-semibold capitalize text-slate-700 dark:text-slate-300 hidden lg:inline">
            {formattedDate}
          </span>
        </div>

        {/* Modos de visualização + Ações */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="grid grid-cols-3 sm:inline-flex rounded-xl bg-[#E5EBF1] dark:bg-slate-800 border border-slate-300/90 dark:border-slate-700/80 p-1 text-xs">
            <button
              type="button"
              onClick={() => onViewModeChange('day')}
              className={`inline-flex min-h-[38px] sm:min-h-0 items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                viewMode === 'day'
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              Dia
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange('week')}
              className={`inline-flex min-h-[38px] sm:min-h-0 items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Semana
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange('month')}
              className={`inline-flex min-h-[38px] sm:min-h-0 items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                viewMode === 'month'
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <CalendarRange className="h-3.5 w-3.5" />
              Mês
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onOpenWhatsAppConfirmations && (
              <button
                type="button"
                onClick={onOpenWhatsAppConfirmations}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-600/35 dark:border-emerald-500/40 bg-emerald-600/10 dark:bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600/20 dark:hover:bg-emerald-500/20 transition-colors cursor-pointer shrink-0"
                title={`Sugestão: ${suggestedTarget}`}
              >
                <MessageSquare className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">Confirmar WhatsApp</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenNewModal}
              className="flex-1 sm:flex-none inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-4 py-2.5 sm:py-2 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-500 dark:hover:bg-emerald-400 active:scale-[0.99] transition-all cursor-pointer shadow-md"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Agendar Consulta</span>
            </button>
          </div>
        </div>
      </div>

      {/* Linha 2: Filtros */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 border-t border-slate-300/80 dark:border-slate-800 pt-3 text-xs">
        <div className="hidden sm:flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
          <Filter className="h-3.5 w-3.5 text-slate-500" />
          <span>Filtros:</span>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 flex-1 sm:flex-none">
          <select
            value={selectedPhysioId}
            onChange={(e) => onPhysioChange(e.target.value)}
            className="min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Todos Fisioterapeutas
            </option>
            {physios.length > 0 ? (
              physios.map((p) => (
                <option
                  key={p.id}
                  value={p.id}
                  className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200"
                >
                  {p.name}
                </option>
              ))
            ) : (
              <>
                <option value="u2" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
                  Dr. Jucelino Castro
                </option>
                <option value="u3" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
                  Dra. Aline Castro
                </option>
              </>
            )}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Todos os Status
            </option>
            <option value="confirmed" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Confirmados
            </option>
            <option value="pending" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Pendentes
            </option>
            <option value="in_progress" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Em Atendimento
            </option>
            <option value="completed" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Concluídos
            </option>
            <option value="no_show" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Faltou
            </option>
            <option value="canceled" className="bg-[#F1F5F8] dark:bg-slate-900 text-slate-900 dark:text-slate-200">
              Cancelados
            </option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {typeof totalAppointments === 'number' && (
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#E5EBF1] dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300 tabular-nums">
              {totalAppointments} agendamento{totalAppointments === 1 ? '' : 's'}
            </span>
          )}

          {isSunday && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
              Domingo — clínica fechada
            </span>
          )}

          {isSaturday && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              Sábado — só manhã
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
