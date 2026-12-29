import { useState, useEffect, useRef } from 'react';
import { AttendanceCertificate } from '../../../types';
import {
  fetchCloudJsonCollection,
  upsertCloudJsonRecord,
} from '../../../lib/supabase';

const LOCAL_STORAGE_KEY = 'jc_fisioterapia_certificates_v1';
const CLOUD_TABLE = 'declaracoes';

const defaultCertificates: AttendanceCertificate[] = [
  {
    id: 'JC-DECL-2026-8801',
    patientId: 'p1',
    patientName: 'Maria Silva Oliveira',
    patientCpf: '123.456.789-01',
    appointmentDate: new Date().toISOString().split('T')[0],
    timeSlot: '08:00 - 09:00',
    physioName: 'Dr. Jucelino Castro',
    physioCrefito: 'CREFITO-3/184920-F',
    receptionistName: 'Katiuscia Braga Castro',
    issuedAt: new Date().toISOString(),
    clinicName: 'Jucelino Castro Fisioterapia',
    validationUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}?validar=JC-DECL-2026-8801`,
    status: 'valid',
  },
  {
    id: 'JC-DECL-2026-2345',
    patientId: 'p_jose_rodney',
    patientName: 'JOSE RODNEY',
    patientCpf: '000.000.000-00',
    appointmentDate: new Date().toISOString().split('T')[0],
    timeSlot: '13:30',
    physioName: 'Dr. Jucelino Castro',
    physioCrefito: 'CREFITO-3/184920-F',
    receptionistName: 'Rômulo Chaves',
    issuedAt: new Date().toISOString(),
    clinicName: 'Jucelino Castro Fisioterapia',
    validationUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}?validar=JC-DECL-2026-2345`,
    status: 'valid',
  },
];

function mergeWithDefaults(list: AttendanceCertificate[]): AttendanceCertificate[] {
  const existingIds = new Set(list.map((c) => c.id));
  const combined = [...list];
  defaultCertificates.forEach((def) => {
    if (!existingIds.has(def.id)) {
      combined.push(def);
    }
  });
  return combined;
}

export function useCertificateState() {
  const cloudAvailableRef = useRef(false);

  const [certificates, setCertificates] = useState<AttendanceCertificate[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeWithDefaults(parsed);
        }
      }
    } catch (e) {
      console.error('Error loading certificates', e);
    }
    return defaultCertificates;
  });

  useEffect(() => {
    let active = true;
    fetchCloudJsonCollection<AttendanceCertificate>(CLOUD_TABLE).then(({ available, items }) => {
      if (!active) return;
      cloudAvailableRef.current = available;
      if (available && Array.isArray(items) && items.length > 0) {
        setCertificates(mergeWithDefaults(items));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(certificates));
    } catch {
      // Cache local apenas
    }
  }, [certificates]);

  const generateCertificate = (data: {
    patientId: string;
    patientName: string;
    patientCpf?: string;
    appointmentDate?: string;
    timeSlot?: string;
    physioName?: string;
    physioCrefito?: string;
    receptionistName?: string;
  }): AttendanceCertificate => {
    const todayStr = new Date().toISOString().split('T')[0];
    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const certId = `JC-DECL-${new Date().getFullYear()}-${codeNum}`;
    const baseUrl =
      typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';

    const newCert: AttendanceCertificate = {
      id: certId,
      patientId: data.patientId,
      patientName: data.patientName,
      patientCpf: data.patientCpf || '000.000.000-00',
      appointmentDate: data.appointmentDate || todayStr,
      timeSlot: data.timeSlot || '13:30',
      physioName: data.physioName || 'Dr. Jucelino Castro',
      physioCrefito: data.physioCrefito || 'CREFITO-3/184920-F',
      receptionistName: data.receptionistName || 'Rômulo Chaves',
      issuedAt: new Date().toISOString(),
      clinicName: 'Jucelino Castro Fisioterapia',
      validationUrl: `${baseUrl}?validar=${certId}`,
      status: 'valid',
    };

    upsertCloudJsonRecord(CLOUD_TABLE, newCert, cloudAvailableRef.current);

    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      const currentList: AttendanceCertificate[] = saved ? JSON.parse(saved) : [];
      const updatedList = [newCert, ...currentList.filter((c) => c.id !== newCert.id)];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedList));
    } catch {
      // Cache local apenas
    }

    setCertificates((prev) => [newCert, ...prev.filter((c) => c.id !== newCert.id)]);
    return newCert;
  };

  const getCertificateById = (id: string): AttendanceCertificate | undefined => {
    if (!id) return undefined;

    let cleanInput = id.trim();
    if (cleanInput.includes('validar=')) {
      cleanInput = cleanInput.split('validar=')[1].split('&')[0];
    }
    const upper = cleanInput.toUpperCase();
    const stripped = upper.replace(/[^A-Z0-9]/g, '');

    let match = certificates.find((c) => {
      if (!c || !c.id) return false;
      const certUpper = c.id.toUpperCase();
      const certStripped = certUpper.replace(/[^A-Z0-9]/g, '');
      return certUpper === upper || certStripped === stripped || certUpper.endsWith(upper);
    });
    if (match) return match;

    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed: AttendanceCertificate[] = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          match = parsed.find((c) => {
            if (!c || !c.id) return false;
            const certUpper = c.id.toUpperCase();
            const certStripped = certUpper.replace(/[^A-Z0-9]/g, '');
            return certUpper === upper || certStripped === stripped || certUpper.endsWith(upper);
          });
          if (match) return match;
        }
      }
    } catch {
      // Ignora erro de leitura local
    }

    match = defaultCertificates.find((c) => {
      const certUpper = c.id.toUpperCase();
      const certStripped = certUpper.replace(/[^A-Z0-9]/g, '');
      return certUpper === upper || certStripped === stripped || certUpper.endsWith(upper);
    });

    return match;
  };

  return {
    certificates,
    generateCertificate,
    getCertificateById,
  };
}
