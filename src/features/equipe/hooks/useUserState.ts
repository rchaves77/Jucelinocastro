import { useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../../../types';
import { mockUsers } from '../../../db/mockDb';
import { supabase, isSupabaseConfigured } from '../../../lib/supabase';
import { hashPassword, isHashedPassword } from '../../../utils/passwordHash';

const STORAGE_KEY = 'jc_clinic_users';

export interface CloudSyncResult {
  ok: boolean;
  syncedToCloud: boolean;
  error?: string;
}

export function useUserState() {
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to parse users from localStorage', e);
    }
    return mockUsers;
  });

  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(isSupabaseConfigured);

  const fetchCloudUsers = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoadingUsers(false);
      return;
    }

    setIsLoadingUsers(true);
    try {
      const { data, error } = await supabase.from('usuarios').select('*');
      if (!error && data && data.length > 0) {
        setUsers((prev) => {
          const prevById = new Map<string, User>(prev.map((u) => [u.id, u]));
          return data.map((item) => {
            const localMatch = prevById.get(item.id);
            return {
              id: item.id,
              name: item.name,
              email: item.email,
              role: item.role as UserRole,
              specialty: item.specialty,
              crefito: item.crefito,
              phone: localMatch?.phone,
              avatarUrl: item.avatar_url,
              status: item.status || 'active',
              password: item.password || '123',
              createdAt: item.created_at
                ? new Date(item.created_at).toLocaleDateString('pt-BR')
                : undefined,
            };
          });
        });
      }
    } catch (err) {
      console.warn('Supabase users fetch error:', err);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    fetchCloudUsers();
  }, [fetchCloudUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save users to localStorage', e);
    }
  }, [users]);

  const preparePassword = async (rawPassword?: string): Promise<string> => {
    const value = rawPassword?.trim() || '123';
    if (isHashedPassword(value)) return value;
    try {
      return await hashPassword(value);
    } catch {
      return value;
    }
  };

  const addUser = async (userData: Omit<User, 'id'>): Promise<User> => {
    const securedPassword = await preparePassword(userData.password);
    const newUser: User = {
      ...userData,
      id: `u_${Date.now()}`,
      password: securedPassword,
      avatarUrl:
        userData.avatarUrl ||
        'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
    };
    setUsers((prev) => [newUser, ...prev]);

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('usuarios').upsert({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        specialty: newUser.specialty,
        crefito: newUser.crefito,
        avatar_url: newUser.avatarUrl,
        status: newUser.status || 'active',
        password: newUser.password,
      });
      if (error) console.error('Supabase user save error:', error.message);
    }

    return newUser;
  };

  const updateUser = async (
    id: string,
    updatedData: Partial<User>
  ): Promise<CloudSyncResult> => {
    const currentTarget = users.find((u) => u.id === id);
    if (!currentTarget) {
      return { ok: false, syncedToCloud: false, error: 'Usuário não encontrado.' };
    }

    const nextPayload: Partial<User> = { ...updatedData };
    if (typeof updatedData.password === 'string' && updatedData.password.trim().length > 0) {
      nextPayload.password = await preparePassword(updatedData.password);
    } else if ('password' in nextPayload && !nextPayload.password) {
      delete nextPayload.password;
    }

    const updatedUser: User = { ...currentTarget, ...nextPayload };

    setUsers((prev) => prev.map((user) => (user.id === id ? updatedUser : user)));

    if (!isSupabaseConfigured || !supabase) {
      return { ok: true, syncedToCloud: false };
    }

    try {
      const cloudRow = {
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        specialty: updatedUser.specialty ?? null,
        crefito: updatedUser.crefito ?? null,
        avatar_url: updatedUser.avatarUrl ?? null,
        status: updatedUser.status || 'active',
        password: updatedUser.password || '123',
      };

      const { data, error } = await supabase
        .from('usuarios')
        .update(cloudRow)
        .eq('id', id)
        .select('id');

      if (error) {
        console.error('Supabase user update error:', error.message);
        return { ok: true, syncedToCloud: false, error: error.message };
      }

      if (!data || data.length === 0) {
        const { error: upsertError } = await supabase.from('usuarios').upsert({
          id: updatedUser.id,
          ...cloudRow,
        });
        if (upsertError) {
          console.error('Supabase user upsert error:', upsertError.message);
          return { ok: true, syncedToCloud: false, error: upsertError.message };
        }
      }

      return { ok: true, syncedToCloud: true };
    } catch (err: any) {
      console.error('Supabase user update exception:', err);
      return { ok: true, syncedToCloud: false, error: err?.message || 'Erro de conexão' };
    }
  };

  const changeUserPassword = async (
    userId: string,
    newPlainPassword: string
  ): Promise<CloudSyncResult> => {
    const trimmed = newPlainPassword.trim();
    if (trimmed.length < 4) {
      return {
        ok: false,
        syncedToCloud: false,
        error: 'A nova senha deve ter pelo menos 4 caracteres.',
      };
    }

    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) {
      return { ok: false, syncedToCloud: false, error: 'Usuário não encontrado.' };
    }

    const hashedPassword = await preparePassword(trimmed);
    const updatedUser: User = { ...targetUser, password: hashedPassword };

    setUsers((prev) => prev.map((u) => (u.id === userId ? updatedUser : u)));

    if (!isSupabaseConfigured || !supabase) {
      return { ok: true, syncedToCloud: false };
    }

    try {
      const { data, error } = await supabase
        .from('usuarios')
        .update({ password: hashedPassword })
        .eq('id', userId)
        .select('id');

      if (error) {
        console.error('Supabase password update error:', error.message);
        return { ok: true, syncedToCloud: false, error: error.message };
      }

      if (data && data.length > 0) {
        return { ok: true, syncedToCloud: true };
      }

      // Fallback by email if cloud ID differs
      const { data: emailData, error: emailError } = await supabase
        .from('usuarios')
        .update({ password: hashedPassword })
        .eq('email', targetUser.email)
        .select('id');

      if (!emailError && emailData && emailData.length > 0) {
        return { ok: true, syncedToCloud: true };
      }

      // Final fallback: upsert full row
      const { error: upsertError } = await supabase.from('usuarios').upsert({
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        specialty: updatedUser.specialty ?? null,
        crefito: updatedUser.crefito ?? null,
        avatar_url: updatedUser.avatarUrl ?? null,
        status: updatedUser.status || 'active',
        password: hashedPassword,
      });

      if (upsertError) {
        console.error('Supabase password upsert error:', upsertError.message);
        return { ok: true, syncedToCloud: false, error: upsertError.message };
      }

      return { ok: true, syncedToCloud: true };
    } catch (err: any) {
      console.error('Supabase password change exception:', err);
      return { ok: true, syncedToCloud: false, error: err?.message || 'Erro de conexão' };
    }
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((user) => user.id !== id));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('usuarios')
        .delete()
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.error('Supabase user delete error:', error.message);
        });
    }
  };

  const registerUser = async (
    userData: Omit<User, 'id' | 'status'> & { requestedRole?: UserRole }
  ): Promise<User> => {
    const securedPassword = await preparePassword(userData.password);
    const newUser: User = {
      ...userData,
      id: `u_${Date.now()}`,
      role: userData.requestedRole || userData.role || 'physio',
      status: 'pending',
      password: securedPassword,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      avatarUrl:
        userData.avatarUrl ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80',
    };
    setUsers((prev) => [newUser, ...prev]);

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('usuarios').upsert({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        specialty: newUser.specialty,
        crefito: newUser.crefito,
        avatar_url: newUser.avatarUrl,
        status: 'pending',
        password: newUser.password,
      });
      if (error) console.error('Supabase user registration error:', error.message);
    }

    return newUser;
  };

  const approveUser = (id: string, assignedRole?: UserRole) => {
    const target = users.find((u) => u.id === id);
    const updatedRole = assignedRole || target?.role || 'physio';

    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              status: 'active',
              role: updatedRole,
            }
          : u
      )
    );

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('usuarios')
        .update({
          status: 'active',
          role: updatedRole,
        })
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.error('Supabase user approve error:', error.message);
        });
    }
  };

  const rejectUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('usuarios')
        .delete()
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.error('Supabase user reject error:', error.message);
        });
    }
  };

  const activeUsers = users.filter((u) => u.status !== 'pending' && u.status !== 'rejected');
  const pendingUsers = users.filter((u) => u.status === 'pending');

  const getPhysios = () => {
    return activeUsers.filter((u) => u.role === 'physio');
  };

  return {
    users,
    activeUsers,
    pendingUsers,
    isLoadingUsers,
    refreshUsers: fetchCloudUsers,
    addUser,
    registerUser,
    approveUser,
    rejectUser,
    updateUser,
    changeUserPassword,
    deleteUser,
    getPhysios,
  };
}
