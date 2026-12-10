'use client';
import { createContext, useContext, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { api } from './api';
import { useAuth } from './auth';
import { useQuery } from './hooks';

// One shared favorites list for the whole app (cards just read from it), kept live over the socket.
const FavCtx = createContext(null);
export const useFavs = () => useContext(FavCtx);

export function FavsProvider({ children }) {
  const { user } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const { data, setData, reload } = useQuery('/favorites/ids', { events: ['favorites:changed'], enabled: !!user });
  const set = useMemo(() => new Set(user ? data || [] : []), [data, user]);

  const value = useMemo(
    () => ({
      has: (id) => set.has(id),
      count: set.size,
      async toggle(id) {
        if (!user) {
          router.push('/login?next=' + encodeURIComponent(path));
          return;
        }
        const on = set.has(id);
        setData(on ? (data || []).filter((x) => x !== id) : [...(data || []), id]); // instant feedback
        try {
          await api(`/favorites/${id}`, { method: on ? 'DELETE' : 'POST' });
        } catch {
          reload();
        }
      },
    }),
    [set, user, data, path, router, setData, reload]
  );
  return <FavCtx.Provider value={value}>{children}</FavCtx.Provider>;
}
