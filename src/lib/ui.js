'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Global UI state: toasts, header search text, and the full-screen product / order / sold overlays.
const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [q, setQ] = useState('');
  const [gender, setGender] = useState('both'); // both | boys | girls  (shared by Home and Categories)
  const [typeId, setTypeId] = useState(null);
  const [productId, setProductId] = useState(null);
  const [order, setOrder] = useState(null); // { items:[{product_id,qty}], fromCart }
  const [sold, setSold] = useState(null); // product object
  const [askProduct, setAskProduct] = useState(null); // product being asked about (confirm sheet)
  // "view store as customer" for staff (kept for the browser tab only)
  const [preview, setPreviewState] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem('abugida_preview') === '1') setPreviewState(true);
    } catch {}
  }, []);
  const setPreview = useCallback((on) => {
    setPreviewState(on);
    try {
      if (on) sessionStorage.setItem('abugida_preview', '1');
      else sessionStorage.removeItem('abugida_preview');
    } catch {}
  }, []);

  const toast = useCallback((message, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      toast,
      q,
      setQ,
      gender,
      setGender,
      typeId,
      setTypeId,
      productId,
      openProduct: setProductId,
      closeProduct: () => setProductId(null),
      order,
      openOrder: (items, fromCart = false) => setOrder({ items, fromCart }),
      closeOrder: () => setOrder(null),
      preview,
      setPreview,
      askProduct,
      openAsk: setAskProduct,
      closeAsk: () => setAskProduct(null),
      sold,
      openSold: setSold,
      closeSold: () => setSold(null),
    }),
    [toasts, toast, q, gender, typeId, productId, order, sold, askProduct, preview, setPreview]
  );
  return <UICtx.Provider value={value}>{children}</UICtx.Provider>;
}