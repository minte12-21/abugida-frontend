'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sheet } from './ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';

// Shown after "Ask price" is tapped (logged-in users): the photo + info, and a Send button.
// Nothing is sent to the owner until the person presses Send.
export default function AskSheet() {
  const { askProduct } = useUI();
  if (!askProduct) return null;
  return <Inner key={askProduct.id} p={askProduct} />;
}

function Inner({ p }) {
  const { t, lang, name, typeName, desc, errText } = useI18n();
  const { user } = useAuth();
  const { closeAsk, closeProduct, toast } = useUI();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    try {
      await api(`/products/${p.id}/ask-chat`, { method: 'POST', body: { lang } });
      closeAsk();
      closeProduct();
      toast(t('ask_sent'));
      router.push(user && user.role === 'admin' ? '/admin/chat' : '/chat');
    } catch (e) {
      toast(errText(e), 'err');
      setBusy(false);
    }
  }

  return (
    <Sheet title={t('ask_price')} onClose={closeAsk}>
      <div className="flex gap-3">
        <div className="w-28 h-28 shrink-0 rounded-2xl overflow-hidden bg-soft">
          {p.images && p.images[0] && <img src={p.images[0]} alt={name(p)} className="w-full h-full object-cover" />}
        </div>
        <div className="min-w-0">
          <div className="font-extrabold text-ink text-lg leading-tight break-words">{name(p)}</div>
          <div className="text-xs font-bold text-gold-deep dark:text-gold mt-0.5">{typeName(p)}</div>
          {desc(p) && <div className="text-sm text-ink/65 mt-1 line-clamp-3">{desc(p)}</div>}
        </div>
      </div>
      <p className="text-sm text-ink/60 mt-3">{t('ask_confirm_hint')}</p>
      <div className="grid grid-cols-2 gap-2 mt-4">
        <button className="btn-ghost !py-3" onClick={closeAsk} disabled={busy}>
          {t('cancel')}
        </button>
        <button className="btn-gold !py-3" onClick={send} disabled={busy}>
          {busy ? '…' : t('ask_send')}
        </button>
      </div>
    </Sheet>
  );
}