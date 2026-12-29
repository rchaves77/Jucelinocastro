import React, { useState, useEffect } from 'react';
import { Camera, Upload, Link, Check, User as UserIcon, RotateCcw } from 'lucide-react';

interface ImageUploaderProps {
  currentImageUrl?: string;
  onImageChange: (imageUrl: string) => void;
  label?: string;
  className?: string;
  presetUrls?: string[];
  previewUrl?: string;
  fallbackInitials?: string;
  allowClear?: boolean;
  clearLabel?: string;
}

const DEFAULT_PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1594824813566-88855ce78905?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
];

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  currentImageUrl,
  onImageChange,
  label = 'Foto de Perfil',
  className = '',
  presetUrls,
  previewUrl,
  fallbackInitials,
  allowClear = false,
  clearLabel = 'Usar automático',
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [urlInput, setUrlInput] = useState(currentImageUrl || '');
  const [isProcessing, setIsProcessing] = useState(false);

  const presets = presetUrls !== undefined ? presetUrls : DEFAULT_PRESET_AVATARS;
  const effectivePreview = currentImageUrl || previewUrl || '';

  useEffect(() => {
    setUrlInput(currentImageUrl || '');
  }, [currentImageUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem é muito grande. Por favor escolha uma foto até 5MB.');
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      onImageChange(base64String);
      setIsProcessing(false);
    };
    reader.onerror = () => {
      alert('Erro ao carregar a imagem.');
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      onImageChange(urlInput.trim());
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {label && (
        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between gap-2 mb-1">
          <span>{label}</span>
          {allowClear && currentImageUrl ? (
            <button
              type="button"
              onClick={() => onImageChange('')}
              className="inline-flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 font-semibold cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{clearLabel}</span>
            </button>
          ) : (
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
              Automático por gênero
            </span>
          )}
        </label>
      )}

      <div className="flex items-center gap-4 bg-[#E6ECF2] dark:bg-slate-950/80 p-3.5 rounded-2xl border border-slate-300/90 dark:border-slate-800 shadow-inner">
        {/* Preview Container */}
        <div className="relative group shrink-0">
          {effectivePreview ? (
            <img
              src={effectivePreview}
              alt="Preview"
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-2xl object-cover border-2 border-emerald-600/40 dark:border-emerald-500/40 shadow-md"
            />
          ) : fallbackInitials ? (
            <div className="h-16 w-16 rounded-2xl bg-[#F7F9FB] dark:bg-white border-2 border-slate-300 flex items-center justify-center text-slate-800 font-bold text-lg shadow-md">
              {fallbackInitials}
            </div>
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-[#F7F9FB] dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-500">
              <UserIcon className="h-6 w-6" />
            </div>
          )}
          {isProcessing && (
            <div className="absolute inset-0 rounded-2xl bg-slate-950/60 flex items-center justify-center">
              <span className="h-4 w-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Tab Controls & Inputs */}
        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex items-center gap-1 bg-[#DCE4EC] dark:bg-slate-800/80 p-1 rounded-xl border border-slate-300/80 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 sm:py-1 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Upload className="h-3 w-3" />
              <span>Arquivo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 sm:py-1 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                activeTab === 'url'
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Link className="h-3 w-3" />
              <span>Link URL</span>
            </button>

            {presets.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('presets')}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 sm:py-1 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  activeTab === 'presets'
                    ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Camera className="h-3 w-3" />
                <span>Modelos ({presets.length})</span>
              </button>
            )}
          </div>

          {/* Mode 1: File Upload */}
          {activeTab === 'upload' && (
            <div>
              <label className="flex items-center justify-center gap-2 w-full py-2.5 sm:py-2 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 hover:border-emerald-600/50 dark:hover:border-emerald-500/50 hover:bg-[#EDF2F7] dark:hover:bg-slate-800/80 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer transition-colors">
                <Upload className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Escolher foto do computador / celular</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* Mode 2: Link URL */}
          {activeTab === 'url' && (
            <div className="flex gap-1.5">
              <input
                type="url"
                placeholder="https://exemplo.com/foto.jpg"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:border-emerald-600 dark:focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleUrlSubmit}
                className="rounded-xl bg-emerald-600 dark:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-700 dark:hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                OK
              </button>
            </div>
          )}

          {/* Mode 3: Presets */}
          {activeTab === 'presets' && presets.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto py-0.5">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onImageChange(preset)}
                  className={`relative rounded-xl overflow-hidden border-2 transition-transform hover:scale-105 shrink-0 cursor-pointer ${
                    effectivePreview === preset
                      ? 'border-emerald-600 dark:border-emerald-400 ring-2 ring-emerald-500/40'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <img
                    src={preset}
                    alt={`Avatar ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 object-cover"
                  />
                  {effectivePreview === preset && (
                    <div className="absolute inset-0 bg-emerald-600/40 dark:bg-emerald-500/40 flex items-center justify-center text-white">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
