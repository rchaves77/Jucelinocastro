import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

function getRioBrancoBuildInfo() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Rio_Branco',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value || '';
  const year = get('year') || String(now.getFullYear());
  const formatted = `${get('day')}/${get('month')}/${year} às ${get('hour')}:${get('minute')}`;

  return { formatted, year };
}

export default defineConfig(() => {
  const buildInfo = getRioBrancoBuildInfo();

  return {
    plugins: [react(), tailwindcss()],
    define: {
      __APP_LAST_UPDATE__: JSON.stringify(buildInfo.formatted),
      __APP_VERSION_YEAR__: JSON.stringify(buildInfo.year),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 2000,
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
