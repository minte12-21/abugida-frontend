'use client';
import { useCallback } from 'react';
import { api } from './api';
import { copyText } from './format';
import { useI18n } from './i18n';
import { useUI } from './ui';

// "Ask price": opens the owner's Telegram username with a ready message about the product
// (everything except the image). The text is also copied, in case Telegram doesn't prefill it.
export function useAskPrice() {
  const { lang, t, errText } = useI18n();
  const { toast } = useUI();
  return useCallback(
    async (p) => {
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
    [lang, t, errText, toast]
  );
}
