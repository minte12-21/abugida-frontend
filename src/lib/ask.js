'use client';
import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { useAuth } from './auth';
import { copyText } from './format';
import { useI18n } from './i18n';
import { useUI } from './ui';

// "Ask price":
// - logged-in customer / admin: the product photo + info (no price) is sent into their chat with the owner, and the chat opens
// - visitor who is not logged in: opens the owner's Telegram username with a ready message (the text is also copied)
export function useAskPrice() {
  const { lang, t, errText } = useI18n();
  const { toast, closeProduct } = useUI();
  const { user } = useAuth();
  const router = useRouter();
  return useCallback(
    async (p) => {
      if (user && user.role !== 'owner') {
        try {
          await api(`/products/${p.id}/ask-chat`, { method: 'POST', body: { lang } });
          if (closeProduct) closeProduct();
          toast(t('ask_sent'));
          router.push(user.role === 'admin' ? '/admin/chat' : '/chat');
        } catch (e) {
          toast(errText(e), 'err');
        }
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
    [lang, t, errText, toast, closeProduct, user, router]
  );
}