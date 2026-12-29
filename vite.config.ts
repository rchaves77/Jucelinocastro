import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

const VIRTUAL_BUILD_INFO_ID = 'virtual:system-build-info';
const RESOLVED_VIRTUAL_BUILD_INFO_ID = '\0' + VIRTUAL_BUILD_INFO_ID;

function formatRioBrancoTimestamp(date: Date) {
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Rio_Branco',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value || '';
  const year = get('year') || String(date.getFullYear());
  const formatted = `${get('day')}/${get('month')}/${year} às ${get('hour')}:${get('minute')}`;

  return { formatted, year };
}

function getLatestSourceMtime(dir: string): number {
  let latest = 0;
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
        const subLatest = getLatestSourceMtime(fullPath);
        if (subLatest > latest) latest = subLatest;
      } else if (entry.isFile()) {
        const stat = fs.statSync(fullPath);
        if (stat.mtimeMs > latest) latest = stat.mtimeMs;
      }
    }
  } catch {
    return Date.now();
  }
  return latest || Date.now();
}

function readPackageVersion(): string {
  try {
    const pkgRaw = fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf-8');
    const pkg = JSON.parse(pkgRaw);
    return typeof pkg.version === 'string' && pkg.version.trim() ? pkg.version.trim() : '1.0.0';
  } catch {
    return '1.0.0';
  }
}

function systemBuildInfoPlugin(isBuild: boolean): Plugin {
  return {
    name: 'system-build-info',
    resolveId(id) {
      if (id === VIRTUAL_BUILD_INFO_ID) return RESOLVED_VIRTUAL_BUILD_INFO_ID;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_BUILD_INFO_ID) return;
      const timestampMs = isBuild
        ? Date.now()
        : getLatestSourceMtime(path.resolve(__dirname, 'src'));
      const buildDate = new Date(timestampMs);
      const { formatted, year } = formatRioBrancoTimestamp(buildDate);
      const version = readPackageVersion();
      return `
        export const LAST_UPDATE_FORMATTED = ${JSON.stringify(formatted)};
        export const LAST_UPDATE_ISO = ${JSON.stringify(buildDate.toISOString())};
        export const BUILD_YEAR = ${JSON.stringify(year)};
        export const APP_VERSION = ${JSON.stringify(version)};
      `;
    },
  };
}

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  const initialInfo = formatRioBrancoTimestamp(
    new Date(isBuild ? Date.now() : getLatestSourceMtime(path.resolve(__dirname, 'src')))
  );
  const pkgVersion = readPackageVersion();

  return {
    plugins: [react(), tailwindcss(), systemBuildInfoPlugin(isBuild)],
    define: {
      __APP_LAST_UPDATE__: JSON.stringify(initialInfo.formatted),
      __APP_VERSION_YEAR__: JSON.stringify(initialInfo.year),
      __APP_VERSION__: JSON.stringify(pkgVersion),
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
