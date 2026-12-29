import React, { createContext, useContext } from 'react';
import { useUserState } from '../hooks/useUserState';

type UserStateValue = ReturnType<typeof useUserState>;

const UserContext = createContext<UserStateValue | null>(null);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const value = useUserState();
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export function useUsers(): UserStateValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUsers deve ser usado dentro de <UserProvider>.');
  }
  return ctx;
}
