import React from 'react';
import { Patient } from '../../../types';
import { Eye, Pencil, Trash2, User } from 'lucide-react';
import { PatientAvatar } from '../../../components/common/PatientAvatar';

interface PatientTableProps {
  patients: Patient[];
  onSelectPatient: (p: Patient) => void;
  onEditPatient: (p: Patient) => void;
  onDeletePatient?: (p: Patient) => void;
  onZoomImage: (title: string, url: string, category?: string, date?: string, notes?: string) => void;
}

export const PatientTable: React.FC<PatientTableProps> = ({
  patients,
  onSelectPatient,
  onEditPatient,
  onDeletePatient,
  onZoomImage,
}) => {
  if (!patients || patients.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-300/90 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 p-12 text-center">
        <User className="h-10 w-10 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-300">
          Nenhum paciente encontrado
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Ajuste os filtros ou cadastre um novo paciente.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-300/90 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 overflow-hidden shadow-xs transition-colors">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-300/80 dark:border-slate-800 bg-[#E6ECF2] dark:bg-slate-950">
              <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Paciente
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 hidden md:table-cell">
                CPF
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 hidden lg:table-cell">
                Telefone
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 hidden lg:table-cell">
                Fisioterapeuta
              </th>
              <th className="px-4 py-3 text-center text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Status
              </th>
              <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr
                key={patient.id}
                className="border-b border-slate-300/70 dark:border-slate-800 last:border-0 hover:bg-[#E5EBF1]/80 dark:hover:bg-slate-800/50 transition-colors"
              >
                <td className="px-3.5 sm:px-4 py-3">
                  <button
                    onClick={() => onSelectPatient(patient)}
                    className="flex items-center gap-3 text-left cursor-pointer group"
                  >
                    <PatientAvatar
                      name={patient.name}
                      photoUrl={patient.photoUrl}
                      gender={patient.gender}
                      patientId={patient.id}
                      size="sm"
                      className="border border-slate-300 dark:border-slate-700"
                      onClick={(e, resolvedUrl) => {
                        e.stopPropagation();
                        if (resolvedUrl) {
                          onZoomImage(patient.name, resolvedUrl, 'Paciente');
                        }
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[160px] sm:max-w-none group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                        {patient.name}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate max-w-[160px] sm:max-w-none">
                        {patient.phone || patient.email}
                      </p>
                    </div>
                  </button>
                </td>

                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                    {patient.cpf}
                  </span>
                </td>

                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                    {patient.phone}
                  </span>
                </td>

                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className="text-xs text-slate-700 dark:text-slate-300">
                    {patient.assignedPhysioName}
                  </span>
                </td>

                <td className="px-3 sm:px-4 py-3 text-center">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      patient.status === 'Ativo'
                        ? 'bg-emerald-600/12 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30'
                        : patient.status === 'Inativo'
                        ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35 dark:border-amber-500/30'
                    }`}
                  >
                    {patient.status}
                  </span>
                </td>

                <td className="px-3 sm:px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onSelectPatient(patient)}
                      className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-600/10 dark:hover:bg-emerald-500/10 transition-colors cursor-pointer"
                      title="Abrir prontuário"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => onEditPatient(patient)}
                      className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-sky-700 dark:hover:text-sky-400 hover:bg-sky-600/10 dark:hover:bg-sky-500/10 transition-colors cursor-pointer"
                      title="Editar paciente"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    {onDeletePatient && (
                      <button
                        onClick={() => onDeletePatient(patient)}
                        className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Excluir prontuário"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
