'use client';
import { useCallback } from 'react';
import { api } from './api';
import { useAuth } from './auth';
import { copyText } from './format';
import { useI18n } from './i18n';
import { useUI } from './ui';

// "Ask price":
// - logged-in customer / admin: a confirm sheet opens; after pressing Send, the product photo + info (no price) goes into their chat with the owner
// - visitor who is not logged in: opens the owner's Telegram username with a ready message (the text is also copied)
export function useAskPrice() {
  const { lang, t, errText } = useI18n();
  const { toast, openAsk } = useUI();
  const { user } = useAuth();
  return useCallback(
    async (p) => {
      if (user && user.role !== 'owner') {
        openAsk(p); // a confirm sheet with a Send button opens first (see AskSheet)
        return;
      }
      const win = window.open('about:blank', '_blank'); // opened synchronously so popup blockers allow it
      try {
        const r = await api(`/products/${p.id}/ask?lang=${lang}`);
        await copyText(r.text);
        if (r.url) {
          if (win) win.location.href = r.url;
          else window.location.href = r.url;
          toast(t('ask_copied'));
        } else {
          if (win) win.close();
          toast(t('no_telegram'), 'err');
        }
      } catch (e) {
        if (win) win.close();
        toast(errText(e), 'err');
      }
    },
    [lang, t, errText, toast, openAsk, user]
  );
}