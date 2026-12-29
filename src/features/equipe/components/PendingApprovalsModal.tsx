import React, { useState } from 'react';
import { User, UserRole } from '../../../types';
import { X, UserCheck, UserX, Shield, Clock, Check, AlertCircle, Sparkles } from 'lucide-react';

interface PendingApprovalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingUsers: User[];
  onApproveUser: (userId: string, assignedRole: UserRole) => void;
  onRejectUser: (userId: string) => void;
}

export const PendingApprovalsModal: React.FC<PendingApprovalsModalProps> = ({
  isOpen,
  onClose,
  pendingUsers,
  onApproveUser,
  onRejectUser,
}) => {
  // Store selected role for each pending user ID
  const [roleMap, setRoleMap] = useState<Record<string, UserRole>>({});

  if (!isOpen) return null;

  const handleRoleChange = (userId: string, role: UserRole) => {
    setRoleMap((prev) => ({ ...prev, [userId]: role }));
  };

  const getRoleForUser = (user: User): UserRole => {
    return roleMap[user.id] || user.role || 'physio';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 dark:bg-slate-950/80 sm:p-4 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-slate-300 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 p-5 sm:p-6 shadow-2xl text-slate-900 dark:text-slate-100 space-y-5 relative max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-300/90 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0">
              <Clock className="h-6 w-6 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
                <span>Solicitações de Autocadastro</span>
                <span className="rounded-full bg-amber-500/15 dark:bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-400 border border-amber-500/30">
                  {pendingUsers.length} Pendente{pendingUsers.length !== 1 ? 's' : ''}
                </span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Defina o perfil de acesso e libere a entrada no sistema da clínica
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* List of Pending Registrations */}
        {pendingUsers.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6ECF2] dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 text-emerald-700 dark:text-emerald-400">
              <Check className="h-6 w-6 stroke-[3]" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-200">
              Nenhum cadastro pendente
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Todas as solicitações de acesso já foram revisadas e liberadas.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingUsers.map((user) => {
              const currentSelectedRole = getRoleForUser(user);

              return (
                <div
                  key={user.id}
                  className="rounded-2xl border border-slate-300/90 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-950 p-4 space-y-3 hover:border-slate-400 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="h-12 w-12 rounded-2xl object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-bold text-sm border border-emerald-600/30 shrink-0">
                          {(user.name || 'U').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
                          <span>{user.name}</span>
                          <span className="text-[10px] font-mono text-slate-600 dark:text-slate-400 bg-[#E6ECF2] dark:bg-slate-800 px-2 py-0.5 rounded-full">
                            Solicitado em {user.createdAt || 'Hoje'}
                          </span>
                        </h4>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {user.email} {user.phone && `• ${user.phone}`}
                        </div>
                        {user.crefito && (
                          <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">
                            CREFITO: {user.crefito}
                          </div>
                        )}
                        {user.specialty && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-0.5">
                            Especialidade: {user.specialty}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Role Selector */}
                    <div className="space-y-1 sm:text-right shrink-0">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Perfil a Conceder:
                      </label>
                      <select
                        value={currentSelectedRole}
                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-[#E6ECF2] dark:bg-slate-800 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-bold focus:border-emerald-600 dark:focus:border-emerald-500 focus:outline-none cursor-pointer"
                      >
                        <option value="physio">Fisioterapeuta</option>
                        <option value="secretary">Recepção / Secretária</option>
                        <option value="admin">Administrador (ADM)</option>
                        <option value="patient">Paciente (Portal)</option>
                      </select>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-300/70 dark:border-slate-800/80">
                    <button
                      onClick={() => onRejectUser(user.id)}
                      className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                    >
                      <UserX className="h-3.5 w-3.5" />
                      <span>Recusar</span>
                    </button>

                    <button
                      onClick={() => onApproveUser(user.id, currentSelectedRole)}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-4 py-1.5 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-700 dark:hover:bg-emerald-400 transition-colors shadow-md cursor-pointer"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Aprovar & Liberar Acesso</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer info */}
        <div className="pt-2 border-t border-slate-300/90 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 pb-safe">
          <span className="flex items-center gap-1">
            <Shield className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
            Controle seguro e sem custos adicionais
          </span>
          <button
            onClick={onClose}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200 underline font-medium cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
