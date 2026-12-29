import { useState, useEffect, useCallback } from 'react';
import { Patient, Evolution, ExamAttachment, Anamnesis } from '../../../types';
import { mockPatients } from '../../../db/mockDb';
import { supabase, isSupabaseConfigured } from '../../../lib/supabase';
import { resolvePatientPhotoUrl } from '../../../utils/patientAvatar';

interface CloudAnamnesisPayload extends Anamnesis {
  __evolutions?: Evolution[];
  __exams?: ExamAttachment[];
}

function packPatientForCloud(patient: Patient) {
  const baseAnamnesis: Anamnesis = patient.anamnesis || {
    mainComplaint: patient.mainComplaint || '',
    illnessHistory: '',
    painScale: 5,
    physicalExam: '',
    postureAnalysis: '',
    treatmentPlan: '',
    goals: '',
    clinicalObs: '',
    lastUpdated: new Date().toISOString().split('T')[0],
  };

  const anamnesisPayload: CloudAnamnesisPayload = {
    ...baseAnamnesis,
    __evolutions: patient.evolutions || [],
    __exams: patient.exams || [],
  };

  return {
    id: patient.id,
    name: patient.name,
    cpf: patient.cpf,
    phone: patient.phone,
    email: patient.email,
    birth_date: patient.birthDate,
    gender: patient.gender,
    address: patient.address,
    photo_url: patient.photoUrl,
    assigned_physio_id: patient.assignedPhysioId,
    assigned_physio_name: patient.assignedPhysioName,
    main_complaint: patient.mainComplaint,
    status: patient.status,
    anamnesis: anamnesisPayload,
  };
}

function unpackCloudAnamnesis(raw: any, fallbackComplaint: string): {
  anamnesis: Anamnesis;
  evolutions: Evolution[];
  exams: ExamAttachment[];
} {
  const safeRaw = raw && typeof raw === 'object' ? raw : {};
  const evolutions: Evolution[] = Array.isArray(safeRaw.__evolutions) ? safeRaw.__evolutions : [];
  const exams: ExamAttachment[] = Array.isArray(safeRaw.__exams) ? safeRaw.__exams : [];

  const anamnesis: Anamnesis = {
    mainComplaint: safeRaw.mainComplaint ?? fallbackComplaint ?? '',
    illnessHistory: safeRaw.illnessHistory ?? '',
    painScale: typeof safeRaw.painScale === 'number' ? safeRaw.painScale : 5,
    physicalExam: safeRaw.physicalExam ?? '',
    postureAnalysis: safeRaw.postureAnalysis ?? '',
    treatmentPlan: safeRaw.treatmentPlan ?? '',
    goals: safeRaw.goals ?? '',
    clinicalObs: safeRaw.clinicalObs ?? '',
    lastUpdated: safeRaw.lastUpdated ?? '2026-01-01',
  };

  return { anamnesis, evolutions, exams };
}

function syncPatientToCloud(patient: Patient) {
  if (!isSupabaseConfigured || !supabase) return;
  supabase
    .from('pacientes')
    .upsert(packPatientForCloud(patient))
    .then(({ error }) => {
      if (error) console.error('Supabase patient sync error:', error.message);
    });
}

export function usePatientState() {
  const [patients, setPatients] = useState<Patient[]>(() => {
    try {
      const saved = localStorage.getItem('jc_patients');
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed)) {
        return parsed.map((p: Patient) => ({
          ...p,
          photoUrl: resolvePatientPhotoUrl(p),
        }));
      }
      return mockPatients;
    } catch {
      return mockPatients;
    }
  });

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    async function fetchCloudPatients() {
      try {
        const { data, error } = await supabase!.from('pacientes').select('*');
        if (!error && Array.isArray(data)) {
          const mapped: Patient[] = data.map((item) => {
            const { anamnesis, evolutions, exams } = unpackCloudAnamnesis(
              item.anamnesis,
              item.main_complaint || ''
            );
            return {
              id: item.id,
              name: item.name,
              cpf: item.cpf,
              phone: item.phone,
              email: item.email,
              birthDate: item.birth_date,
              gender: item.gender,
              address: item.address,
              photoUrl: resolvePatientPhotoUrl({
                id: item.id,
                name: item.name,
                gender: item.gender,
                photoUrl: item.photo_url,
              }),
              status: item.status || 'Ativo',
              assignedPhysioId: item.assigned_physio_id || 'u2',
              assignedPhysioName: item.assigned_physio_name || 'Dr. Jucelino Castro',
              mainComplaint: item.main_complaint || 'Sem queixa informada.',
              createdAt: item.created_at
                ? new Date(item.created_at).toISOString().split('T')[0]
                : '2026-01-01',
              anamnesis,
              evolutions,
              exams,
            };
          });
          setPatients(mapped);
        }
      } catch (err) {
        console.warn('Supabase fetch falhou, usando cache local:', err);
      }
    }

    fetchCloudPatients();
  }, []);

  // Cache local leve (remove imagens base64 grandes para nunca estourar cota; fotos completas ficam no Supabase)
  useEffect(() => {
    try {
      const lightweight = patients.map((p) => ({
        ...p,
        photoUrl: p.photoUrl?.startsWith('data:') ? '' : p.photoUrl,
        exams: (p.exams || []).map((ex) => ({
          ...ex,
          imageUrl: ex.imageUrl?.startsWith('data:') ? '' : ex.imageUrl,
        })),
      }));
      localStorage.setItem('jc_patients', JSON.stringify(lightweight));
    } catch {
      // Ignora silenciosamente se exceder cota local — fonte oficial é a nuvem Supabase
    }
  }, [patients]);

  const mutateAndSyncPatient = useCallback(
    (patientId: string, updater: (patient: Patient) => Patient) => {
      let updatedSnapshot: Patient | null = null;

      setPatients((prev) =>
        (prev || []).map((p) => {
          if (p.id !== patientId) return p;
          updatedSnapshot = updater(p);
          return updatedSnapshot;
        })
      );

      setSelectedPatient((prev) => (prev && prev.id === patientId ? updater(prev) : prev));

      if (updatedSnapshot) {
        syncPatientToCloud(updatedSnapshot);
      } else {
        const existing = patients.find((p) => p.id === patientId);
        if (existing) {
          syncPatientToCloud(updater(existing));
        }
      }
    },
    [patients]
  );

  const filteredPatients = (patients || []).filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      p.name?.toLowerCase().includes(q) ||
      p.cpf?.includes(searchQuery) ||
      p.phone?.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const handleSavePatient = (patientData: Partial<Patient>) => {
    let updatedOrNewPatient: Patient;

    if (editingPatient) {
      const merged = { ...editingPatient, ...patientData } as Patient;
      updatedOrNewPatient = {
        ...merged,
        photoUrl: resolvePatientPhotoUrl(merged),
      };
      setPatients((prev) =>
        (prev || []).map((p) => (p.id === editingPatient.id ? updatedOrNewPatient : p))
      );
      if (selectedPatient?.id === editingPatient.id) {
        setSelectedPatient(updatedOrNewPatient);
      }
    } else {
      const newId = patientData.id || `p_${Date.now()}`;
      const newName = patientData.name || 'Paciente sem nome';
      const newGender = patientData.gender || 'Outro';
      updatedOrNewPatient = {
        id: newId,
        name: newName,
        cpf: patientData.cpf || '000.000.000-00',
        phone: patientData.phone || '(68) 99999-9999',
        email: patientData.email || '',
        birthDate: patientData.birthDate || '1990-01-01',
        gender: newGender,
        address: patientData.address?.trim() ?? '',
        photoUrl: resolvePatientPhotoUrl({
          id: newId,
          name: newName,
          gender: newGender,
          photoUrl: patientData.photoUrl,
        }),
        status: patientData.status || 'Ativo',
        assignedPhysioId: patientData.assignedPhysioId || 'u2',
        assignedPhysioName: patientData.assignedPhysioName || 'Dr. Jucelino Castro',
        mainComplaint: patientData.mainComplaint || 'Sem queixa informada.',
        createdAt: new Date().toISOString().split('T')[0],
        anamnesis: patientData.anamnesis || {
          mainComplaint: patientData.mainComplaint || '',
          illnessHistory: '',
          painScale: 5,
          physicalExam: '',
          postureAnalysis: '',
          treatmentPlan: '',
          goals: '',
          clinicalObs: '',
          lastUpdated: new Date().toISOString().split('T')[0],
        },
        evolutions: patientData.evolutions || [],
        exams: patientData.exams || [],
      };
      setPatients((prev) => [updatedOrNewPatient, ...(prev || [])]);
    }

    syncPatientToCloud(updatedOrNewPatient);

    setIsPatientModalOpen(false);
    setEditingPatient(null);
  };

  const handleUpdatePatient = (patientId: string, updatedFields: Partial<Patient>) => {
    mutateAndSyncPatient(patientId, (p) => {
      const merged = { ...p, ...updatedFields };
      return {
        ...merged,
        photoUrl: resolvePatientPhotoUrl(merged),
      };
    });
  };

  const handleDeletePatient = (patientId: string) => {
    setPatients((prev) => (prev || []).filter((p) => p.id !== patientId));

    if (selectedPatient?.id === patientId) {
      setSelectedPatient(null);
    }

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('pacientes')
        .delete()
        .eq('id', patientId)
        .then(({ error }) => {
          if (error) console.error('Supabase patient delete error:', error.message);
        });
    }
  };

  const handleAddEvolution = (patientId: string, evolution: Omit<Evolution, 'id'>) => {
    const newEvo: Evolution = { ...evolution, id: `evo_${Date.now()}` };
    mutateAndSyncPatient(patientId, (p) => ({
      ...p,
      evolutions: [newEvo, ...(p.evolutions || [])],
    }));
  };

  const handleUpdateEvolution = (
    patientId: string,
    evolutionId: string,
    updatedEvo: Partial<Evolution>
  ) => {
    mutateAndSyncPatient(patientId, (p) => ({
      ...p,
      evolutions: (p.evolutions || []).map((e) =>
        e.id === evolutionId ? { ...e, ...updatedEvo } : e
      ),
    }));
  };

  const handleDeleteEvolution = (patientId: string, evolutionId: string) => {
    mutateAndSyncPatient(patientId, (p) => ({
      ...p,
      evolutions: (p.evolutions || []).filter((e) => e.id !== evolutionId),
    }));
  };

  const handleConfirmPatientAttendance = (
    patientId: string,
    appointmentDetails: { timeSlot?: string; type?: string; physioName?: string }
  ) => {
    const newEvo: Evolution = {
      id: `evo_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      timeSlot: appointmentDetails.timeSlot || '',
      type: appointmentDetails.type || 'Sessão',
      physioName: appointmentDetails.physioName || 'Dr. Jucelino Castro',
      description: `Presença confirmada na recepção. Atendimento de ${appointmentDetails.type || 'Sessão'} às ${appointmentDetails.timeSlot || '--:--'}.`,
      procedures: [],
      observations: 'Registro automático gerado pela confirmação de presença.',
    };

    mutateAndSyncPatient(patientId, (p) => ({
      ...p,
      evolutions: [newEvo, ...(p.evolutions || [])],
    }));
  };

  const handleLogPatientCancellation = (
    patientId: string,
    details: { date?: string; timeSlot?: string; physioName?: string }
  ) => {
    const newEvo: Evolution = {
      id: `evo_${Date.now()}`,
      date: details.date || new Date().toISOString().split('T')[0],
      timeSlot: details.timeSlot || '',
      type: 'Cancelamento',
      physioName: details.physioName || 'Dr. Jucelino Castro',
      description: `Agendamento cancelado — ${details.date || ''} às ${details.timeSlot || '--:--'}.`,
      procedures: [],
      observations: 'Registro automático gerado pelo cancelamento na agenda.',
    };

    mutateAndSyncPatient(patientId, (p) => ({
      ...p,
      evolutions: [newEvo, ...(p.evolutions || [])],
    }));
  };

  const handleLogPatientAbsence = (
    patientId: string,
    details: { date?: string; timeSlot?: string; physioName?: string }
  ) => {
    const newEvo: Evolution = {
      id: `evo_${Date.now()}`,
      date: details.date || new Date().toISOString().split('T')[0],
      timeSlot: details.timeSlot || '',
      type: 'Falta',
      physioName: details.physioName || 'Dr. Jucelino Castro',
      description: `Falta registrada — ${details.date || ''} às ${details.timeSlot || '--:--'}.`,
      procedures: [],
      observations: 'Registro automático gerado pela marcação de falta na agenda.',
    };

    mutateAndSyncPatient(patientId, (p) => ({
      ...p,
      evolutions: [newEvo, ...(p.evolutions || [])],
    }));
  };

  const handleAddExam = (patientId: string, exam: Omit<ExamAttachment, 'id'>) => {
    const newExam: ExamAttachment = { ...exam, id: `ex_${Date.now()}` };
    mutateAndSyncPatient(patientId, (p) => ({
      ...p,
      exams: [newExam, ...(p.exams || [])],
    }));
  };

  return {
    patients: filteredPatients,
    allPatients: patients,
    selectedPatient,
    setSelectedPatient,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isPatientModalOpen,
    setIsPatientModalOpen,
    editingPatient,
    setEditingPatient,
    handleSavePatient,
    handleUpdatePatient,
    handleDeletePatient,
    handleAddEvolution,
    handleUpdateEvolution,
    handleDeleteEvolution,
    handleConfirmPatientAttendance,
    handleLogPatientCancellation,
    handleLogPatientAbsence,
    handleAddExam,
  };
}
