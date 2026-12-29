import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  (import.meta as any).env?.VITE_SUPABASE_URL || 'https://cvfxnjdlbzalmimrntjz.supabase.co';
const supabaseAnonKey =
  (import.meta as any).env?.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN2ZnhuamRsYnphbG1pbXJudGp6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3ODE4NTAsImV4cCI6MjEwMTM1Nzg1MH0.DYNbzmGMfJ9r0xdKix3tndt5RhjKntoCC54Co3JWD0s';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-supabase-project.supabase.co'
);

export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function isMissingTableError(error: any): boolean {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

/**
 * Helper genérico para tabelas JSONB em nuvem (tarefas, declaracoes, auditoria, templates, chat_mensagens)
 */
export async function fetchCloudJsonCollection<T>(
  tableName: string
): Promise<{ available: boolean; items: T[] | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { available: false, items: null };
  }

  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('id, payload, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      if (isMissingTableError(error)) {
        return { available: false, items: null };
      }
      console.warn(`Supabase fetch em ${tableName} falhou:`, error.message);
      return { available: true, items: null };
    }

    const items = (data || [])
      .map((row: any) => row?.payload as T)
      .filter((item): item is T => Boolean(item));

    return { available: true, items };
  } catch {
    return { available: false, items: null };
  }
}

export function upsertCloudJsonRecord<T extends { id: string }>(
  tableName: string,
  record: T,
  isAvailable: boolean
) {
  if (!isAvailable || !isSupabaseConfigured || !supabase) return;
  supabase
    .from(tableName)
    .upsert({
      id: record.id,
      payload: record,
    })
    .then(({ error }) => {
      if (error && !isMissingTableError(error)) {
        console.warn(`Supabase upsert em ${tableName} falhou:`, error.message);
      }
    });
}

export function deleteCloudJsonRecord(tableName: string, id: string, isAvailable: boolean) {
  if (!isAvailable || !isSupabaseConfigured || !supabase) return;
  supabase
    .from(tableName)
    .delete()
    .eq('id', id)
    .then(({ error }) => {
      if (error && !isMissingTableError(error)) {
        console.warn(`Supabase delete em ${tableName} falhou:`, error.message);
      }
    });
}

export function clearCloudJsonTable(tableName: string, isAvailable: boolean) {
  if (!isAvailable || !isSupabaseConfigured || !supabase) return;
  supabase
    .from(tableName)
    .delete()
    .neq('id', '')
    .then(({ error }) => {
      if (error && !isMissingTableError(error)) {
        console.warn(`Supabase clear em ${tableName} falhou:`, error.message);
      }
    });
}

/**
 * SQL Schema script helper for setting up tables in Supabase Dashboard SQL Editor
 */
export const SUPABASE_SQL_SETUP = `
-- ====================================================================
-- SCRIPT DE CRIAÇÃO E ATUALIZAÇÃO - JUCELINO CASTRO FISIOTERAPIA (SUPABASE NUVEM)
-- Cole este script no SQL Editor do seu Supabase (https://supabase.com/dashboard)
-- e clique em "RUN". Seguro para rodar mesmo com tabelas já existentes.
-- ====================================================================

-- 1. TABELA DE USUÁRIOS E EQUIPE (LOGINS & PERFIS)
CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  specialty TEXT,
  crefito TEXT,
  avatar_url TEXT,
  status TEXT DEFAULT 'active',
  password TEXT DEFAULT '123',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABELA DE PACIENTES, PRONTUÁRIOS, EVOLUÇÕES E EXAMES
CREATE TABLE IF NOT EXISTS pacientes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cpf TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  birth_date TEXT,
  gender TEXT,
  address TEXT,
  photo_url TEXT,
  assigned_physio_id TEXT,
  assigned_physio_name TEXT,
  main_complaint TEXT,
  status TEXT DEFAULT 'Ativo',
  anamnesis JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABELA DE AGENDAMENTOS
CREATE TABLE IF NOT EXISTS agendamentos (
  id TEXT PRIMARY KEY,
  patient_id TEXT REFERENCES pacientes(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  patient_phone TEXT,
  physio_id TEXT NOT NULL,
  physio_name TEXT NOT NULL,
  date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  type TEXT NOT NULL,
  room TEXT NOT NULL,
  status TEXT DEFAULT 'confirmed',
  price NUMERIC DEFAULT 180,
  notes TEXT,
  is_encaixe BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE agendamentos ADD COLUMN IF NOT EXISTS is_encaixe BOOLEAN DEFAULT FALSE;

-- 4. TABELAS COMPLEMENTARES 100% EM NUVEM
CREATE TABLE IF NOT EXISTS tarefas (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS declaracoes (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auditoria (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_mensagens (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. POLÍTICAS DE ACESSO (RLS)
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tarefas ENABLE ROW LEVEL SECURITY;
ALTER TABLE declaracoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_mensagens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Acesso total usuarios" ON usuarios;
CREATE POLICY "Acesso total usuarios" ON usuarios FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Acesso total pacientes" ON pacientes;
CREATE POLICY "Acesso total pacientes" ON pacientes FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Acesso total agendamentos" ON agendamentos;
CREATE POLICY "Acesso total agendamentos" ON agendamentos FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Acesso total tarefas" ON tarefas;
CREATE POLICY "Acesso total tarefas" ON tarefas FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Acesso total declaracoes" ON declaracoes;
CREATE POLICY "Acesso total declaracoes" ON declaracoes FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Acesso total auditoria" ON auditoria;
CREATE POLICY "Acesso total auditoria" ON auditoria FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Acesso total templates" ON templates;
CREATE POLICY "Acesso total templates" ON templates FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Acesso total chat_mensagens" ON chat_mensagens;
CREATE POLICY "Acesso total chat_mensagens" ON chat_mensagens FOR ALL USING (true) WITH CHECK (true);
`;
