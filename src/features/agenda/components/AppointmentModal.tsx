import React, { useState, useEffect, useMemo } from 'react';
import { Appointment, Patient, User } from '../../../types';
import {
  X,
  UserCheck,
  Shield,
  Phone,
  User as UserIcon,
  Zap,
  AlertTriangle,
  Lock,
  MapPin,
  Sun,
  Moon,
  Calendar,
} from 'lucide-react';
import { getSlotConfig } from '../../../config/contact';

interface SaveAppointmentData extends Partial<Appointment> {
  isNewPatient?: boolean;
  patientAddress?: string;
  newPatientData?: {
    name: string;
    phone: string;
    cpf: string;
    address?: string;
    procedureType: string;
  };
}

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveAppointmentData) => boolean | void;
  initialData?: Appointment | null;
  defaultDate?: string;
  patients?: Patient[];
  onOpenNewPatient?: () => void;
  physios?: User[];
  existingAppointments?: Appointment[];
}

type FieldErrors = {
  patientName?: string;
  phone?: string;
  slot?: string;
  date?: string;
};

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  defaultDate = new Date().toISOString().split('T')[0],
  patients = [],
  physios = [],
  existingAppointments = [],
}) => {
  const [patientNameInput, setPatientNameInput] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [cpf, setCpf] = useState('');
  const [address, setAddress] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [physioId, setPhysioId] = useState('u2');
  const [date, setDate] = useState(defaultDate);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [type, setType] = useState<Appointment['type']>('Sessão');
  const [room, setRoom] = useState('Quiropraxia - Sala 01');
  const [price, setPrice] = useState('180');
  const [notes, setNotes] = useState('');
  const [isEncaixe, setIsEncaixe] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  };

  const slotConfig = getSlotConfig(date);
  const dayOfWeek = new Date(`${date}T00:00:00`).getDay();
  const isSaturday = dayOfWeek === 6;
  const isSunday = dayOfWeek === 0;

  const allSlots = useMemo(
    () => [...slotConfig.morning, ...slotConfig.afternoon],
    [slotConfig.morning, slotConfig.afternoon]
  );

  // Mapa rápido de ocupação por horário na data selecionada (para os chips táteis)
  const dayOccupancyMap = useMemo(() => {
    const editingId = initialData?.id || null;
    const map: Record<string, { titular: Appointment | null; encaixe: Appointment | null }> = {};
    for (const app of existingAppointments || []) {
      if (app.id === editingId) continue;
      if (app.status === 'canceled' || app.status === 'no_show') continue;
      if (app.date !== date) continue;
      if (!map[app.timeSlot]) {
        map[app.timeSlot] = { titular: null, encaixe: null };
      }
      if (app.isEncaixe) {
        map[app.timeSlot].encaixe = app;
      } else {
        map[app.timeSlot].titular = app;
      }
    }
    return map;
  }, [existingAppointments, date, initialData]);

  const slotOccupancy = dayOccupancyMap[timeSlot] || { titular: null, encaixe: null };
  const titularOcupado = Boolean(slotOccupancy.titular);
  const encaixeOcupado = Boolean(slotOccupancy.encaixe);
  const slotLotado = titularOcupado && encaixeOcupado;
  const titularBloqueado = isSaturday && slotConfig.afternoon.includes(timeSlot);

  useEffect(() => {
    if (!isOpen) return;

    setErrors({});

    if (initialData && initialData.id) {
      setSelectedPatientId(initialData.patientId);
      setPatientNameInput(initialData.patientName);
      setPhone(initialData.patientPhone ? formatPhone(initialData.patientPhone) : '');
      const existingP = patients.find((p) => p.id === initialData.patientId);
      setCpf(existingP?.cpf ? formatCPF(existingP.cpf) : '');
      setAddress(
        existingP?.address && existingP.address !== 'Endereço a atualizar' ? existingP.address : ''
      );
      setPhysioId(initialData.physioId || 'u2');
      setDate(initialData.date || defaultDate);
      setTimeSlot(initialData.timeSlot || '09:00');
      setType(initialData.type || 'Sessão');
      setRoom(initialData.room || 'Quiropraxia - Sala 01');
      setPrice(initialData.price ? initialData.price.toString() : '180');
      setNotes(initialData.notes || '');
      setIsEncaixe(Boolean(initialData.isEncaixe));
    } else if (initialData && !initialData.id) {
      setSelectedPatientId(null);
      setPatientNameInput('');
      setPhone('');
      setCpf('');
      setAddress('');
      setPhysioId(initialData.physioId || 'u2');
      setRoom(initialData.room || 'Quiropraxia - Sala 01');
      setDate(initialData.date || defaultDate);
      setTimeSlot(initialData.timeSlot || '09:00');
      setType(initialData.type || 'Sessão');
      setPrice(initialData.price ? initialData.price.toString() : '180');
      setNotes(initialData.notes || '');
      setIsEncaixe(Boolean(initialData.isEncaixe));
    } else {
      setSelectedPatientId(null);
      setPatientNameInput('');
      setPhone('');
      setCpf('');
      setAddress('');
      setPhysioId('u2');
      setRoom('Quiropraxia - Sala 01');
      setDate(defaultDate);
      setTimeSlot(slotConfig.morning[0] || '07:30');
      setType('Sessão');
      setPrice('180');
      setNotes('');
      setIsEncaixe(false);
    }
  }, [isOpen, initialData, defaultDate]);

  const handleNameInputChange = (value: string) => {
    setPatientNameInput(value);
    setShowSuggestions(true);
    setErrors((prev) => ({ ...prev, patientName: undefined }));

    const match = (patients || []).find(
      (p) => p.name?.toLowerCase() === value.toLowerCase().trim()
    );
    if (match) {
      setSelectedPatientId(match.id);
      if (match.phone) setPhone(formatPhone(match.phone));
      if (match.cpf) setCpf(formatCPF(match.cpf));
      setAddress(match.address && match.address !== 'Endereço a atualizar' ? match.address : '');
    } else {
      setSelectedPatientId(null);
    }
  };

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    setErrors((prev) => ({ ...prev, date: undefined, slot: undefined }));

    const cfg = getSlotConfig(newDate);
    const slots = [...cfg.morning, ...cfg.afternoon];
    if (!slots.includes(timeSlot)) {
      setTimeSlot(cfg.morning[0] || '07:30');
    }
  };

  const handleSlotChange = (newSlot: string) => {
    setTimeSlot(newSlot);
    setErrors((prev) => ({ ...prev, slot: undefined }));

    const occ = dayOccupancyMap[newSlot];
    const isAfternoonSlot = slotConfig.afternoon.includes(newSlot);
    if (isSaturday && isAfternoonSlot) {
      setIsEncaixe(true);
    } else if (occ?.titular && !occ?.encaixe) {
      setIsEncaixe(true);
    } else if (!occ?.titular) {
      setIsEncaixe(false);
    }
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};

    if (!patientNameInput.trim()) {
      next.patientName = 'Informe o nome do paciente.';
    }

    if (!phone.trim()) {
      next.phone = 'Informe o celular ou WhatsApp do paciente.';
    } else if (phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Telefone incompleto. Use DDD + número.';
    }

    if (isSunday) {
      next.date = 'A clínica não abre aos domingos. Escolha outra data.';
    }

    if (!allSlots.includes(timeSlot)) {
      next.slot = 'Este horário não está disponível nesta data.';
    }

    if (titularBloqueado && !isEncaixe) {
      next.slot = 'Sábado à tarde aceita apenas encaixe. Marque como Encaixe para continuar.';
    }

    if (isEncaixe && encaixeOcupado) {
      next.slot = `O encaixe das ${timeSlot} já está com ${slotOccupancy.encaixe?.patientName}.`;
    }

    if (!isEncaixe && titularOcupado) {
      next.slot = `O horário ${timeSlot} já tem titular (${slotOccupancy.titular?.patientName}). A vaga de encaixe está livre.`;
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const selectedPhysioObj = physios.find((p) => p.id === physioId);
    const resolvedPhysioName = selectedPhysioObj ? selectedPhysioObj.name : 'Dr. Jucelino Castro';
    const matchedPatient = (patients || []).find((p) => p.id === selectedPatientId);
    const isNew = !matchedPatient;

    const payload: SaveAppointmentData = isNew
      ? {
          isNewPatient: true,
          patientAddress: address.trim(),
          newPatientData: {
            name: patientNameInput.trim(),
            phone: phone.trim(),
            cpf: cpf.trim() || '000.000.000-00',
            address: address.trim(),
            procedureType: type,
          },
          physioId,
          physioName: resolvedPhysioName,
          date,
          timeSlot,
          type,
          room,
          price: Number(price) || 180,
          notes,
          status: 'confirmed',
          isEncaixe,
        }
      : {
          isNewPatient: false,
          patientId: matchedPatient.id,
          patientName: matchedPatient.name,
          patientPhone: phone.trim() || matchedPatient.phone,
          patientAddress: address.trim(),
          patientPhoto: matchedPatient.photoUrl,
          physioId,
          physioName: resolvedPhysioName,
          date,
          timeSlot,
          type,
          room,
          price: Number(price) || 180,
          notes,
          status: 'confirmed',
          isEncaixe,
        };

    const result = onSave(payload);

    if (result === false) {
      setErrors({ slot: 'Não foi possível salvar. Verifique o horário e tente novamente.' });
      return;
    }

    onClose();
  };

  if (!isOpen) return null;

  const suggestions = (patients || [])
    .filter((p) => p.name?.toLowerCase().includes(patientNameInput.toLowerCase().trim()))
    .slice(0, 6);

  const renderSlotChip = (s: string, isAfternoon: boolean) => {
    const occ = dayOccupancyMap[s];
    const hasT = Boolean(occ?.titular);
    const hasE = Boolean(occ?.encaixe);
    const satOnlyEncaixe = isSaturday && isAfternoon;
    const isFull = (hasT || satOnlyEncaixe) && hasE;
    const isSelected = timeSlot === s;

    return (
      <button
        key={s}
        type="button"
        onClick={() => handleSlotChange(s)}
        className={`relative flex min-h-[42px] sm:min-h-[36px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 font-mono text-xs font-bold tabular-nums transition-all cursor-pointer ${
          isSelected
            ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 border-emerald-600 dark:border-emerald-400 shadow-sm scale-[1.02]'
            : isFull
            ? 'border-rose-500/30 bg-rose-500/8 text-rose-700/70 dark:text-rose-400/70 line-through'
            : hasT || hasE
            ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:border-amber-500'
            : 'border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
        }`}
        title={
          isFull
            ? `${s} — Lotado`
            : hasT
            ? `${s} — Titular ocupado, encaixe livre`
            : satOnlyEncaixe
            ? `${s} — Sábado à tarde (encaixe)`
            : `${s} — Disponível`
        }
      >
        <span>{s}</span>
        {!isSelected && (hasT || hasE) && !isFull && (
          <span className="text-[8px] font-sans font-bold uppercase tracking-tight leading-none opacity-85">
            Encaixe
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-slate-300/90 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[94dvh] sm:max-h-[90vh]">
        {/* Mobile Drag Handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden bg-[#F1F5F8] dark:bg-slate-900">
          <div className="h-1.5 w-11 rounded-full bg-slate-400/60 dark:bg-slate-700" />
        </div>

        {/* Sticky Header */}
        <div className="flex items-center justify-between border-b border-slate-300/80 dark:border-slate-800 px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/12 dark:bg-emerald-500/15 border border-emerald-600/30 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                {initialData?.id ? 'Editar Agendamento' : 'Novo Agendamento'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Preencha os dados e toque no horário desejado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          {/* Scrollable Body */}
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Paciente */}
            <div className="space-y-3 rounded-2xl bg-[#E6ECF2] dark:bg-slate-950 p-3.5 sm:p-4 border border-slate-300/80 dark:border-slate-800 relative">
              <div className="relative">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <UserIcon className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    Nome do Paciente *
                  </span>
                  {selectedPatientId ? (
                    <span className="text-[10px] text-emerald-800 dark:text-emerald-400 font-bold bg-emerald-600/12 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-600/30 dark:border-emerald-500/20">
                      Cadastrado
                    </span>
                  ) : patientNameInput.trim() ? (
                    <span className="text-[10px] text-amber-800 dark:text-amber-400 font-bold bg-amber-500/15 dark:bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/35 dark:border-amber-500/20">
                      Novo Paciente
                    </span>
                  ) : null}
                </label>

                <input
                  type="text"
                  value={patientNameInput}
                  onChange={(e) => handleNameInputChange(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  placeholder="DIGITE O NOME DO PACIENTE"
                  className={`w-full rounded-xl border bg-[#F7F9FB] dark:bg-slate-900 px-3.5 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 font-medium uppercase ${
                    errors.patientName
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 dark:border-slate-700 focus:border-emerald-500 focus:ring-emerald-500'
                  }`}
                  autoComplete="off"
                />

                {errors.patientName && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="h-3 w-3" />
                    {errors.patientName}
                  </p>
                )}

                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-700/60">
                    {suggestions.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPatientNameInput(p.name);
                          setSelectedPatientId(p.id);
                          if (p.phone) setPhone(formatPhone(p.phone));
                          if (p.cpf) setCpf(formatCPF(p.cpf));
                          setAddress(
                            p.address && p.address !== 'Endereço a atualizar' ? p.address : ''
                          );
                          setShowSuggestions(false);
                          setErrors((prev) => ({ ...prev, patientName: undefined }));
                        }}
                        className="w-full min-h-[42px] sm:min-h-0 text-left px-3.5 py-2.5 sm:py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-emerald-600/10 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <div>{p.name}</div>
                        {p.phone && (
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            {p.phone}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                    <Phone className="h-3 w-3 text-emerald-700 dark:text-emerald-400" /> Celular /
                    WhatsApp *
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(formatPhone(e.target.value));
                      setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="(68) 99206-4951"
                    className={`w-full min-w-0 rounded-xl border bg-[#F7F9FB] dark:bg-slate-900 px-3.5 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 font-mono ${
                      errors.phone
                        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                        : 'border-slate-300 dark:border-slate-700 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="h-3 w-3" />
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                    <Shield className="h-3 w-3 text-emerald-700 dark:text-emerald-400" /> CPF do
                    Paciente
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cpf}
                    onChange={(e) => setCpf(formatCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3.5 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-emerald-700 dark:text-emerald-400" /> Endereço do
                  Paciente
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rua, número, bairro, cidade - UF"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-3.5 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Data + Seletor Visual de Horários (Toque rápido no celular) */}
            <div className="rounded-2xl border border-slate-300/80 dark:border-slate-800 bg-[#E6ECF2] dark:bg-slate-950 p-3.5 sm:p-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                  Data da Consulta
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className={`w-full rounded-xl border bg-[#F7F9FB] dark:bg-slate-800 px-3.5 py-3 sm:py-2.5 text-base sm:text-xs font-bold font-mono text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 ${
                    errors.date
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 dark:border-slate-700 focus:border-emerald-500 focus:ring-emerald-500'
                  }`}
                />
                {errors.date && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="h-3 w-3" />
                    {errors.date}
                  </p>
                )}
              </div>

              {!isSunday && (
                <div className="space-y-3">
                  {slotConfig.morning.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-2">
                        <Sun className="h-3.5 w-3.5" />
                        Manhã (07:30 – 11:00)
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
                        {slotConfig.morning.map((s) => renderSlotChip(s, false))}
                      </div>
                    </div>
                  )}

                  {slotConfig.afternoon.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300 mb-2">
                        <Moon className="h-3.5 w-3.5" />
                        {isSaturday ? 'Tarde (apenas encaixe)' : 'Tarde (13:30 – 17:30)'}
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                        {slotConfig.afternoon.map((s) => renderSlotChip(s, true))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Status do horário escolhido */}
              <div className="pt-2 border-t border-slate-300/70 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Ocupação das <span className="font-mono">{timeSlot}</span>
                  </span>
                  {slotLotado && (
                    <span className="text-[10px] font-black text-rose-700 dark:text-rose-400 bg-rose-500/12 px-2 py-0.5 rounded-full border border-rose-500/30">
                      LOTADO
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div
                    className={`rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                      titularOcupado
                        ? 'border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-600/10 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-300/80 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-900 text-slate-500'
                    }`}
                  >
                    <span className="block text-[9px] uppercase tracking-wider opacity-70">
                      Titular
                    </span>
                    <span className="truncate block">
                      {titularOcupado ? slotOccupancy.titular?.patientName : 'Livre'}
                    </span>
                  </div>

                  <div
                    className={`rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                      encaixeOcupado
                        ? 'border-amber-500/35 bg-amber-500/12 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300'
                        : 'border-slate-300/80 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-900 text-slate-500'
                    }`}
                  >
                    <span className="block text-[9px] uppercase tracking-wider opacity-70">
                      Encaixe
                    </span>
                    <span className="truncate block">
                      {encaixeOcupado ? slotOccupancy.encaixe?.patientName : 'Livre'}
                    </span>
                  </div>
                </div>

                {titularBloqueado && (
                  <p className="flex items-start gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                    <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    Sábado à tarde aceita apenas encaixe.
                  </p>
                )}

                {errors.slot && (
                  <p className="flex items-start gap-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    {errors.slot}
                  </p>
                )}
              </div>
            </div>

            {/* Tipo: Titular ou Encaixe */}
            <div className="rounded-2xl border border-slate-300/80 dark:border-slate-800 bg-[#E6ECF2] dark:bg-slate-950 p-3.5 space-y-2">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Tipo de Agendamento
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEncaixe(false);
                    setErrors((prev) => ({ ...prev, slot: undefined }));
                  }}
                  disabled={titularOcupado || titularBloqueado}
                  className={`min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 rounded-xl text-xs font-bold transition-all ${
                    !isEncaixe
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-sm'
                      : 'bg-[#F7F9FB] dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  } ${
                    titularOcupado || titularBloqueado
                      ? 'opacity-40 cursor-not-allowed'
                      : 'cursor-pointer'
                  }`}
                >
                  Titular
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEncaixe(true);
                    setErrors((prev) => ({ ...prev, slot: undefined }));
                  }}
                  disabled={encaixeOcupado}
                  className={`min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    isEncaixe
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-[#F7F9FB] dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  } ${encaixeOcupado ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  Encaixe
                </button>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {isEncaixe
                  ? 'Encaixe: atendimento simultâneo na vaga secundária do mesmo horário.'
                  : 'Titular: ocupa a vaga principal do horário.'}
              </p>
            </div>

            {/* Profissional, Procedimento, Sala, Valor */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Profissional
                </label>
                <select
                  value={physioId}
                  onChange={(e) => setPhysioId(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                >
                  <option value="u2">Dr. Jucelino Castro</option>
                  {physios
                    .filter((p) => p.id !== 'u2')
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Tipo de Procedimento
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as Appointment['type'])}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-emerald-700 dark:text-emerald-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                >
                  <option value="Sessão">Sessão</option>
                  <option value="Avaliação">Avaliação</option>
                  <option value="Retorno">Retorno</option>
                  <option value="Pilates">Pilates</option>
                  <option value="RPG">RPG</option>
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Sala
                </label>
                <select
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                >
                  <option value="Quiropraxia - Sala 01">Quiropraxia - Sala 01</option>
                  <option value="Osteopatia - Sala 02">Osteopatia - Sala 02</option>
                  <option value="Pilates - Sala 03">Pilates - Sala 03</option>
                  <option value="RPG - Sala 04">RPG - Sala 04</option>
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Valor (R$)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  min="0"
                  step="10"
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-3 sm:py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* Observações */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Observações
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Informações adicionais sobre o agendamento"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-3.5 py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
              />
            </div>
          </div>

          {/* Sticky Bottom Footer (sempre acessível no mobile) */}
          <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3.5 pb-safe border-t border-slate-300/80 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] sm:min-h-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#E5EBF1] dark:bg-slate-800 px-4 py-2.5 sm:py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none min-h-[46px] sm:min-h-0 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-5 py-2.5 sm:py-2 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-500 dark:hover:bg-emerald-400 active:scale-[0.99] shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <UserCheck className="h-4 w-4" />
              <span>Salvar Agendamento</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
