'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dict } from './dict';

const I18nCtx = createContext(null);
export const useI18n = () => useContext(I18nCtx);

// Amharic is the default; the visitor's choice is remembered.
export function I18nProvider({ children }) {
  const [lang, setLang] = useState('am');

  useEffect(() => {
    try {
      const l = localStorage.getItem('abugida_lang');
      if (l === 'en' || l === 'am') setLang(l);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((k) => dict[lang][k] ?? dict.en[k] ?? k, [lang]);

  const value = useMemo(
    () => ({
      lang,
      t,
      toggle() {
        const n = lang === 'am' ? 'en' : 'am';
        setLang(n);
        try {
          localStorage.setItem('abugida_lang', n);
        } catch {}
      },
      // bilingual data helpers
      name: (p) => (lang === 'en' ? p.name_en || p.name : p.name),
      desc: (p) => (lang === 'en' ? p.description_en || p.description : p.description || p.description_en),
      typeName: (p) => (lang === 'en' ? p.type_en || p.type_am : p.type_am || p.type_en),
      typeObj: (ty) => (lang === 'en' ? ty.name_en || ty.name_am : ty.name_am || ty.name_en),
      errText: (e) => {
        const key = 'err_' + ((e && e.code) || 'generic');
        const base = dict[lang][key] || dict.en[key] || dict[lang].err_generic;
        const d = e && e.data && e.data.detail;
        return d ? `${base} (${d})` : base;
      },
    }),
    [lang, t]
  );
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}
