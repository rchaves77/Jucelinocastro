import React, { useState } from 'react';
import { Database, CheckCircle2, AlertCircle, Copy, ExternalLink, X, Terminal } from 'lucide-react';
import { isSupabaseConfigured, SUPABASE_SQL_SETUP } from '../../lib/supabase';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 dark:bg-slate-950/80 p-0 sm:p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-slate-300/90 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-300/80 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600/12 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-600/25 dark:border-emerald-500/30">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Banco de Dados em Nuvem (Supabase)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Sincronização em nuvem para Pacientes, Evoluções, Exames, Agenda, Equipe e Ferramentas
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar janela do Supabase"
            className="rounded-full p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status Indicator */}
        <div className="mt-5">
          {isSupabaseConfigured ? (
            <div className="flex items-start gap-3 border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-600/10 dark:bg-emerald-500/10 p-3.5 rounded-2xl text-emerald-900 dark:text-emerald-300">
              <CheckCircle2 className="h-6 w-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs text-emerald-900 dark:text-emerald-300">
                  Supabase Nuvem Ativo & Conectado!
                </p>
                <p className="text-[11px] text-emerald-800/90 dark:text-emerald-400/80 mt-0.5">
                  Pacientes, evoluções, exames, agendamentos e equipe salvam direto na nuvem. Para ativar também Tarefas, Declarações, Auditoria, Modelos e Chat na nuvem, execute o script SQL abaixo no Supabase.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 border border-amber-600/30 dark:border-amber-500/30 bg-amber-500/10 p-3.5 rounded-2xl text-amber-900 dark:text-amber-300">
              <AlertCircle className="h-6 w-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs text-amber-900 dark:text-amber-300">
                  Supabase Aguardando Variáveis de Ambiente
                </p>
                <p className="text-[11px] text-amber-800/90 dark:text-amber-400/80 mt-0.5">
                  Preencha as chaves do Supabase para sincronizar seus dados na nuvem.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <span className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              Script SQL Completo (Supabase SQL Editor)
            </span>
            <button
              onClick={handleCopySql}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600/12 dark:bg-emerald-500/20 px-3 py-1.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30 hover:bg-emerald-600/20 dark:hover:bg-emerald-500/30 transition-colors cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copied ? 'Copiado!' : 'Copiar Script SQL'}</span>
            </button>
          </div>

          <pre className="max-h-56 overflow-y-auto rounded-xl bg-slate-900 dark:bg-slate-950 p-3.5 text-[11px] font-mono text-emerald-300 dark:text-emerald-400 border border-slate-300 dark:border-slate-800 leading-relaxed">
            {SUPABASE_SQL_SETUP}
          </pre>

          <div className="flex items-center justify-between pt-2">
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <span>Abrir Painel Supabase</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              onClick={onClose}
              className="rounded-xl bg-emerald-600 dark:bg-emerald-500 px-5 py-2 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-700 dark:hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
