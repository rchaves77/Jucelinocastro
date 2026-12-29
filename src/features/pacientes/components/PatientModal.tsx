import React, { useState, useEffect } from 'react';
import { Patient } from '../../../types';
import { X, MapPin } from 'lucide-react';
import { ImageUploader } from '../../../components/common/ImageUploader';
import { formatCPF, formatPhone } from '../../../utils/masks';
import {
  MALE_AUTO_AVATARS,
  FEMALE_AUTO_AVATARS,
  hasCustomPatientPhoto,
  resolvePatientPhotoUrl,
  getPatientInitials,
} from '../../../utils/patientAvatar';

interface PatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (patient: Partial<Patient>) => void;
  initialData?: Patient | null;
}

export const PatientModal: React.FC<PatientModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Patient['gender']>('Feminino');
  const [address, setAddress] = useState('');
  const [mainComplaint, setMainComplaint] = useState('');
  const [physioId, setPhysioId] = useState('u2');
  const [photoUrl, setPhotoUrl] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCpf(initialData.cpf);
      setPhone(initialData.phone);
      setEmail(initialData.email);
      setBirthDate(initialData.birthDate);
      setGender(initialData.gender);
      setAddress(
        initialData.address && initialData.address !== 'Endereço a atualizar'
          ? initialData.address
          : ''
      );
      setMainComplaint(initialData.mainComplaint);
      setPhysioId(initialData.assignedPhysioId || 'u2');
      setPhotoUrl(hasCustomPatientPhoto(initialData.photoUrl) ? initialData.photoUrl : '');
    } else {
      setName('');
      setCpf('');
      setPhone('');
      setEmail('');
      setBirthDate('1990-01-01');
      setGender('Feminino');
      setAddress('');
      setMainComplaint('');
      setPhysioId('u2');
      setPhotoUrl('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const autoPreviewUrl = resolvePatientPhotoUrl({
    id: initialData?.id,
    name: name || 'Paciente',
    gender,
    photoUrl,
  });

  const genderPresets =
    gender === 'Masculino'
      ? MALE_AUTO_AVATARS
      : gender === 'Feminino'
      ? FEMALE_AUTO_AVATARS
      : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedPhoto = resolvePatientPhotoUrl({
      id: initialData?.id,
      name: name.trim().toUpperCase(),
      gender,
      photoUrl,
    });
    onSave({
      name: name.trim().toUpperCase(),
      cpf,
      phone,
      email,
      birthDate,
      gender,
      address,
      mainComplaint,
      photoUrl: resolvedPhoto,
      assignedPhysioId: physioId,
      assignedPhysioName: physioId === 'u3' ? 'Dra. Aline Castro' : 'Dr. Jucelino Castro',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
      <div className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl bg-[#F1F5F8] dark:bg-slate-900 shadow-2xl border border-slate-300/90 dark:border-slate-800 overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col max-h-[93dvh] sm:max-h-[90vh]">
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="h-1.5 w-11 rounded-full bg-slate-400/60 dark:bg-slate-700" />
        </div>

        <div className="flex items-center justify-between border-b border-slate-300/80 dark:border-slate-800 px-5 sm:px-6 py-3.5 shrink-0">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
            {initialData ? 'Editar Cadastro de Paciente' : 'Novo Cadastro de Paciente'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Patient Photo Uploader */}
            <div className="bg-[#E6ECF2] dark:bg-slate-950/60 p-3.5 rounded-2xl border border-slate-300/80 dark:border-slate-800">
              <ImageUploader
                label="Foto do Paciente (Foto de Perfil / Câmera)"
                currentImageUrl={photoUrl}
                previewUrl={autoPreviewUrl}
                fallbackInitials={getPatientInitials(name || 'Paciente')}
                presetUrls={genderPresets}
                allowClear={true}
                clearLabel="Usar foto automática"
                onImageChange={(url) => setPhotoUrl(url)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Nome Completo (Caixa Alta)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                placeholder="DIGITE O NOME DO PACIENTE..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition-colors uppercase"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  CPF
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={cpf}
                  onChange={(e) => setCpf(formatCPF(e.target.value))}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none font-mono transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Telefone / WhatsApp
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  placeholder="(68) 9 9999-8888"
                  maxLength={16}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none font-mono transition-colors"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Data de Nasc.
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Gênero
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Patient['gender'])}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none transition-colors"
                >
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Fisioterapeuta
                </label>
                <select
                  value={physioId}
                  onChange={(e) => setPhysioId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none transition-colors"
                >
                  <option value="u2">Dr. Jucelino Castro</option>
                  <option value="u3">Dra. Aline Castro</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                Endereço Completo
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua, número, bairro, cidade - UF"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Queixa Principal / Motivo da Consulta
              </label>
              <textarea
                value={mainComplaint}
                onChange={(e) => setMainComplaint(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition-colors"
                placeholder="Descreva brevemente o sintoma ou diagnóstico inicial..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 px-4 sm:px-6 py-3.5 pb-safe border-t border-slate-300/80 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] sm:min-h-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#E5EBF1] dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-5 py-2 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-500 dark:hover:bg-emerald-400 transition-colors shadow-md cursor-pointer"
            >
              Salvar Paciente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
