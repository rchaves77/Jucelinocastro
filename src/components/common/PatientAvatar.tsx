import React, { useState, useEffect } from 'react';
import type { Patient } from '../../types';
import { resolvePatientPhotoUrl, getPatientInitials } from '../../utils/patientAvatar';

interface PatientAvatarProps {
  name: string;
  photoUrl?: string | null;
  gender?: Patient['gender'] | string | null;
  patientId?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: (e: React.MouseEvent, resolvedUrl: string) => void;
}

const SIZE_CLASSES: Record<NonNullable<PatientAvatarProps['size']>, string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
};

export const PatientAvatar: React.FC<PatientAvatarProps> = ({
  name,
  photoUrl,
  gender,
  patientId,
  size = 'sm',
  className = '',
  onClick,
}) => {
  const resolvedUrl = resolvePatientPhotoUrl({
    id: patientId,
    name,
    gender,
    photoUrl,
  });

  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl]);

  const sizeCls = SIZE_CLASSES[size];
  const initials = getPatientInitials(name);

  if (resolvedUrl && !imgFailed) {
    return (
      <img
        src={resolvedUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        onClick={onClick ? (e) => onClick(e, resolvedUrl) : undefined}
        className={`${sizeCls} rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeCls} rounded-full shrink-0 flex items-center justify-center font-bold tracking-wide bg-white text-slate-800 border border-slate-300 select-none ${className}`}
    >
      {initials}
    </div>
  );
};
