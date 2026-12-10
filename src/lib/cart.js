'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);
const KEY = 'abugida_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // [{ id, qty }]

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(raw)) setItems(raw.filter((i) => i && typeof i.id === 'string' && i.qty > 0));
    } catch {}
  }, []);

  const save = useCallback((next) => {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      has: (id) => items.some((i) => i.id === id),
      add(id, qty = 1) {
        const f = items.find((i) => i.id === id);
        save(f ? items.map((i) => (i.id === id ? { ...i, qty: Math.min(99, i.qty + qty) } : i)) : [...items, { id, qty }]);
      },
      setQty(id, qty) {
        save(qty <= 0 ? items.filter((i) => i.id !== id) : items.map((i) => (i.id === id ? { ...i, qty: Math.min(99, qty) } : i)));
      },
      remove: (id) => save(items.filter((i) => i.id !== id)),
      prune: (validIds) => {
        const next = items.filter((i) => validIds.includes(i.id));
        if (next.length !== items.length) save(next);
      },
      clear: () => save([]),
    }),
    [items, save]
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
