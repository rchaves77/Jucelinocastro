import { useState, useEffect } from 'react';
import { Appointment, AppointmentStatus, AppointmentType } from '../../../types';
import { mockAppointments } from '../../../db/mockDb';
import { supabase, isSupabaseConfigured } from '../../../lib/supabase';

export type ViewMode = 'day' | 'week' | 'month';

const ENCAIXE_TAG = '[ENCAIXE]';

function encodeNotesWithEncaixe(notes?: string, isEncaixe?: boolean): string {
  const clean = (notes || '').replace(/\s*\[ENCAIXE\]\s*/g, ' ').trim();
  if (!isEncaixe) return clean;
  return clean ? `${ENCAIXE_TAG} ${clean}` : ENCAIXE_TAG;
}

function decodeNotesAndEncaixe(rawNotes?: string | null, rawColumn?: boolean | null): {
  notes: string;
  isEncaixe: boolean;
} {
  const text = rawNotes || '';
  const hasTag = text.includes(ENCAIXE_TAG);
  return {
    notes: text.replace(/\s*\[ENCAIXE\]\s*/g, ' ').trim(),
    isEncaixe: Boolean(rawColumn || hasTag),
  };
}

export function useAgendaState() {
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const saved = localStorage.getItem('jc_appointments');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : mockAppointments;
    } catch {
      return mockAppointments;
    }
  });

  const [selectedDate, setSelectedDate] = useState<string>(
    () => new Date().toISOString().split('T')[0]
  );
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [selectedPhysioId, setSelectedPhysioId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

  // Busca inicial no Supabase (nuvem), quando configurado
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    async function fetchCloudAppointments() {
      try {
        const { data, error } = await supabase!.from('agendamentos').select('*');
        if (!error && Array.isArray(data)) {
          const mapped: Appointment[] = data.map((item) => {
            const { notes, isEncaixe } = decodeNotesAndEncaixe(
              item.notes,
              item.is_encaixe ?? item.isEncaixe
            );
            return {
              id: item.id,
              patientId: item.patient_id || 'p1',
              patientName: item.patient_name,
              patientPhone: item.patient_phone || '(68) 99999-9999',
              physioId: item.physio_id || 'u2',
              physioName: item.physio_name || 'Dr. Jucelino Castro',
              date: item.date,
              timeSlot: item.time_slot,
              status: item.status as AppointmentStatus,
              type: item.type as AppointmentType,
              room: item.room || 'Quiropraxia - Sala 01',
              price: Number(item.price) || 180,
              notes,
              isEncaixe,
            };
          });
          setAppointments(mapped);
        }
      } catch (err) {
        console.warn('Supabase agendamentos fetch falhou, usando cache local:', err);
      }
    }

    fetchCloudAppointments();
  }, []);

  // Cache local rápido (dados oficiais ficam no Supabase)
  useEffect(() => {
    try {
      localStorage.setItem('jc_appointments', JSON.stringify(appointments));
    } catch {
      // Ignora caso o cache local esteja cheio
    }
  }, [appointments]);

  const syncStatusToCloud = (id: string, status: AppointmentStatus) => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase
      .from('agendamentos')
      .update({ status })
      .eq('id', id)
      .then(({ error }) => {
        if (error) console.error('Supabase status update falhou:', error.message);
      });
  };

  // Transição automática de in_progress para completed após 30 minutos
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const autoCompletedIds: string[] = [];
      setAppointments((prev) =>
        (prev || []).map((app) => {
          if (app.status === 'in_progress' && app.inProgressAt) {
            const startTime = new Date(app.inProgressAt).getTime();
            if (now - startTime >= 30 * 60 * 1000) {
              autoCompletedIds.push(app.id);
              return { ...app, status: 'completed' };
            }
          }
          return app;
        })
      );
      autoCompletedIds.forEach((id) => syncStatusToCloud(id, 'completed'));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const filteredAppointments = (appointments || []).filter((app) => {
    if (selectedPhysioId !== 'all' && app.physioId !== selectedPhysioId) return false;

    if (statusFilter === 'all') {
      if (app.status === 'canceled' || app.status === 'no_show') return false;
    } else if (app.status !== statusFilter) {
      return false;
    }

    if (viewMode === 'day' && app.date !== selectedDate) return false;
    return true;
  });

  const handleCreateOrUpdate = (appointmentData: Partial<Appointment>): boolean => {
    const isEditingId = editingAppointment ? editingAppointment.id : appointmentData.id || null;
    const date = appointmentData.date || editingAppointment?.date || selectedDate;
    const timeSlot = appointmentData.timeSlot || editingAppointment?.timeSlot || '09:00';
    const physioId = appointmentData.physioId || editingAppointment?.physioId || 'u2';
    const physioName =
      appointmentData.physioName || editingAppointment?.physioName || 'Dr. Jucelino Castro';
    const room = appointmentData.room || editingAppointment?.room || 'Quiropraxia - Sala 01';
    const status = (appointmentData.status ||
      editingAppointment?.status ||
      'confirmed') as AppointmentStatus;
    const isEncaixe = Boolean(
      appointmentData.isEncaixe !== undefined
        ? appointmentData.isEncaixe
        : editingAppointment?.isEncaixe
    );

    // Validação de capacidade: 1 titular + 1 encaixe por horário
    const conflicts = (appointments || []).filter((app) => {
      if (app.id === isEditingId) return false;
      if (app.status === 'canceled' || app.status === 'no_show') return false;
      return app.date === date && app.timeSlot === timeSlot;
    });

    const titulares = conflicts.filter((a) => !a.isEncaixe).length;
    const encaixes = conflicts.filter((a) => a.isEncaixe).length;

    if (!isEncaixe && titulares >= 1) return false;
    if (isEncaixe && encaixes >= 1) return false;

    let targetApp: Appointment;

    if (editingAppointment) {
      targetApp = {
        ...editingAppointment,
        ...appointmentData,
        isEncaixe,
      } as Appointment;

      setAppointments((prev) =>
        (prev || []).map((app) => (app.id === editingAppointment.id ? targetApp : app))
      );
    } else {
      targetApp = {
        id: `app_${Date.now()}`,
        patientId: appointmentData.patientId || 'p1',
        patientName: appointmentData.patientName || 'Novo Paciente',
        patientPhone: appointmentData.patientPhone || '(68) 99999-9999',
        physioId,
        physioName,
        date,
        timeSlot,
        status,
        type: (appointmentData.type as AppointmentType) || 'Sessão',
        room,
        price: appointmentData.price || 180,
        notes: appointmentData.notes,
        isEncaixe,
      };

      setAppointments((prev) => [...(prev || []), targetApp]);
    }

    if (isSupabaseConfigured && supabase) {
      const payload = {
        id: targetApp.id,
        patient_id: targetApp.patientId,
        patient_name: targetApp.patientName,
        patient_phone: targetApp.patientPhone,
        physio_id: targetApp.physioId,
        physio_name: targetApp.physioName,
        date: targetApp.date,
        time_slot: targetApp.timeSlot,
        status: targetApp.status,
        type: targetApp.type,
        room: targetApp.room,
        price: targetApp.price,
        notes: encodeNotesWithEncaixe(targetApp.notes, targetApp.isEncaixe),
      };

      supabase
        .from('agendamentos')
        .upsert(payload)
        .then(({ error }) => {
          if (error) console.error('Supabase agendamentos upsert falhou:', error.message);
        });
    }

    setIsModalOpen(false);
    setEditingAppointment(null);
    return true;
  };

  const handleStartAttendance = (id: string) => {
    const nowIso = new Date().toISOString();
    setAppointments((prev) =>
      (prev || []).map((app) =>
        app.id === id ? { ...app, status: 'in_progress', inProgressAt: nowIso } : app
      )
    );
    syncStatusToCloud(id, 'in_progress');
  };

  const handleCancelAppointment = (id: string) => {
    setAppointments((prev) =>
      (prev || []).map((app) => (app.id === id ? { ...app, status: 'canceled' } : app))
    );
    syncStatusToCloud(id, 'canceled');
  };

  const handleAbsenceAppointment = (id: string) => {
    setAppointments((prev) =>
      (prev || []).map((app) => (app.id === id ? { ...app, status: 'no_show' } : app))
    );
    syncStatusToCloud(id, 'no_show');
  };

  const handleCompleteAppointment = (id: string) => {
    setAppointments((prev) =>
      (prev || []).map((app) => (app.id === id ? { ...app, status: 'completed' } : app))
    );
    syncStatusToCloud(id, 'completed');
  };

  return {
    appointments: filteredAppointments,
    allAppointments: appointments,
    setAppointments,
    selectedDate,
    setSelectedDate,
    viewMode,
    setViewMode,
    selectedPhysioId,
    setSelectedPhysioId,
    statusFilter,
    setStatusFilter,
    isModalOpen,
    setIsModalOpen,
    editingAppointment,
    setEditingAppointment,
    handleCreateOrUpdate,
    handleStartAttendance,
    handleCancelAppointment,
    handleAbsenceAppointment,
    handleCompleteAppointment,
  };
}
