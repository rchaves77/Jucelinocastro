import React, { useState, useEffect } from 'react';
import {
  X,
  User as UserIcon,
  Lock,
  KeyRound,
  Check,
  Shield,
  Save,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CloudCheck,
} from 'lucide-react';
import { User } from '../../../types';
import { formatPhone } from '../../../utils/masks';
import { ClinicLogo } from '../../../components/common/ClinicLogo';
import { verifyPassword } from '../../../utils/passwordHash';
import type { CloudSyncResult } from '../hooks/useUserState';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUpdateProfile: (updated: Partial<User>) => Promise<CloudSyncResult> | void;
  onChangePassword: (newPlainPassword: string) => Promise<CloudSyncResult>;
  onAddAuditLog?: (log: any) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateProfile,
  onChangePassword,
  onAddAuditLog,
}) => {
  const [name, setName] = useState(currentUser.name || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [phone, setPhone] = useState(formatPhone(currentUser.phone || ''));
  const [crefito, setCrefito] = useState(currentUser.crefito || '');
  const [specialty, setSpecialty] = useState(currentUser.specialty || '');

  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setPhone(formatPhone(currentUser.phone || ''));
      setCrefito(currentUser.crefito || '');
      setSpecialty(currentUser.specialty || '');
      setCurrentPasswordInput('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setMessage(null);
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhone(e.target.value));
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingInfo(true);
    setMessage(null);

    try {
      const result = await onUpdateProfile({
        name: name.trim(),
        email: email.trim(),
        phone,
        crefito,
        specialty,
      });

      if (onAddAuditLog) {
        onAddAuditLog({
          authorName: currentUser.name,
          authorRole: currentUser.role,
          action: 'Atualização de Perfil',
          details: `Atualizou dados cadastrais de perfil (${name}, ${email}).`,
          module: 'Equipe',
        });
      }

      const cloudNote =
        result && 'syncedToCloud' in result && result.syncedToCloud
          ? ' Sincronizado permanentemente no banco de dados.'
          : '';
      setMessage({ type: 'success', text: `Perfil atualizado com sucesso!${cloudNote}` });
    } finally {
      setIsSavingInfo(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const isCurrentValid = await verifyPassword(currentPasswordInput, currentUser.password);
    if (!isCurrentValid) {
      setMessage({ type: 'error', text: 'A senha atual informada está incorreta.' });
      return;
    }

    if (!newPassword.trim() || newPassword.trim().length < 4) {
      setMessage({ type: 'error', text: 'A nova senha deve ter pelo menos 4 caracteres.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'A confirmação da nova senha não coincide.' });
      return;
    }

    setIsSavingPassword(true);
    try {
      const result = await onChangePassword(newPassword.trim());

      if (!result.ok) {
        setMessage({
          type: 'error',
          text: result.error || 'Não foi possível alterar a senha. Tente novamente.',
        });
        return;
      }

      if (onAddAuditLog) {
        onAddAuditLog({
          authorName: currentUser.name,
          authorRole: currentUser.role,
          action: 'Alteração Permanente de Senha',
          details: `Usuário ${currentUser.name} alterou a própria senha de acesso (${
            result.syncedToCloud ? 'sincronizada na nuvem' : 'salva localmente'
          }).`,
          module: 'Equipe',
        });
      }

      setCurrentPasswordInput('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      if (result.syncedToCloud) {
        setMessage({
          type: 'success',
          text: 'Senha alterada permanentemente no sistema e salva na nuvem (Supabase)!',
        });
      } else {
        setMessage({
          type: 'error',
          text: `Senha salva localmente, mas houve falha ao sincronizar na nuvem: ${
            result.error || 'verifique sua conexão'
          }.`,
        });
      }
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl border border-slate-300/90 dark:border-slate-700 bg-[#F1F5F8] dark:bg-slate-900 p-5 sm:p-6 shadow-2xl text-slate-900 dark:text-slate-100 space-y-5 relative max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-300/80 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <img
              src={
                currentUser.avatarUrl ||
                'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80'
              }
              alt={currentUser.name}
              className="h-12 w-12 rounded-2xl object-cover border-2 border-emerald-600 dark:border-emerald-500 shadow-sm"
            />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Gestão de Perfil & Segurança
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Edite suas informações e altere sua senha permanentemente pelo sistema
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {message && (
          <div
            className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 border ${
              message.type === 'success'
                ? 'bg-emerald-600/12 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30'
                : 'bg-rose-500/12 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30'
            }`}
          >
            {message.type === 'success' ? (
              <Check className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Password Change Form */}
        <form
          onSubmit={handleChangePassword}
          className="space-y-4 rounded-2xl border border-amber-500/35 bg-[#E6ECF2] dark:bg-slate-950/70 p-4"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Alterar Senha Permanentemente
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/12 dark:bg-emerald-500/10 border border-emerald-600/30 dark:border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
              <CloudCheck className="h-3 w-3" /> Salva direto no Supabase
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Senha Atual
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  placeholder="Informe sua senha atual"
                  value={currentPasswordInput}
                  onChange={(e) => setCurrentPasswordInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 pr-10 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={showCurrentPassword ? 'Ocultar senha atual' : 'Mostrar senha atual'}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nova Senha
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="Mínimo 4 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 pr-10 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
                    required
                    minLength={4}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                    aria-label={showNewPassword ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Confirmar Nova Senha
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Repita a nova senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 pr-10 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
                    required
                    minLength={4}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                    aria-label={
                      showConfirmPassword
                        ? 'Ocultar confirmação de senha'
                        : 'Mostrar confirmação de senha'
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSavingPassword}
            className="flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors shadow-md cursor-pointer disabled:opacity-60"
          >
            {isSavingPassword ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            <span>
              {isSavingPassword ? 'Salvando na nuvem...' : 'Salvar Nova Senha Permanentemente'}
            </span>
          </button>
        </form>

        <form
          onSubmit={handleSaveInfo}
          className="space-y-4 rounded-2xl border border-slate-300/90 dark:border-slate-800 bg-[#E6ECF2] dark:bg-slate-950/50 p-4"
        >
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <UserIcon className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            Informações Pessoais & Profissionais
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nome Completo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                E-mail de Acesso
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Telefone
              </label>
              <input
                type="text"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="(68) 9 9999-8888"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 text-base sm:text-xs font-mono text-emerald-700 dark:text-emerald-400 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {currentUser.role === 'physio' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Registro CREFITO
                </label>
                <input
                  type="text"
                  value={crefito}
                  onChange={(e) => setCrefito(e.target.value)}
                  placeholder="CREFITO-3/184920-F"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Especialidade / Cargo
            </label>
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3 py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSavingInfo}
            className="flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-4 py-2 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-500 dark:hover:bg-emerald-400 transition-colors shadow-md cursor-pointer disabled:opacity-60"
          >
            {isSavingInfo ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isSavingInfo ? 'Salvando...' : 'Salvar Informações do Perfil'}</span>
          </button>
        </form>

        {currentUser?.role === 'admin' && (
          <div className="space-y-3 rounded-2xl border border-emerald-600/30 dark:border-emerald-500/30 bg-[#E6ECF2] dark:bg-slate-950/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                Logo Oficial da Clínica
              </h3>
              <ClinicLogo variant="header" />
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              O logo exibido em todos os ambientes do sistema é sempre o arquivo oficial da clínica.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
