'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from './api';
import { resetSocket, useSocketEvents } from './socket';
import { clearQueryCache } from './hooks';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const r = await api('/auth/me');
      setUser(r.user);
    } catch (e) {
      if (e.status === 401) {
        tokenStore.clear();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // owner changed this account (role / details) -> pick it up live
  useSocketEvents(['session:changed'], () => refresh());

  const value = useMemo(
    () => ({
      user,
      loading,
      refresh,
      setUser,
      setSession(token, u) {
        tokenStore.set(token);
        clearQueryCache();
        setUser(u);
        resetSocket();
      },
      logout() {
        tokenStore.clear();
        clearQueryCache();
        setUser(null);
        resetSocket();
      },
    }),
    [user, loading, refresh]
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
