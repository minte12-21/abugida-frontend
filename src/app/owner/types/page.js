'use client';
import { useState } from 'react';
import Icon from '@/components/Icon';
import { Empty, Field, PageTitle, Sheet, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';

function TypeForm({ type, onClose }) {
  const { t, errText } = useI18n();
  const { toast } = useUI();
  const [am, setAm] = useState(type?.name_am || '');
  const [en, setEn] = useState(type?.name_en || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { name_am: am.trim() || undefined, name_en: en.trim() || undefined };
      if (type) await api(`/types/${type.id}`, { method: 'PATCH', body });
      else await api('/types', { method: 'POST', body });
      toast(t('saved'));
      onClose();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet title={type ? t('edit_type') : t('new_type')} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label={t('type_name_am')}>
          <input className="input" value={am} onChange={(e) => setAm(e.target.value)} maxLength={60} />
        </Field>
        <Field label={t('type_name_en')}>
          <input className="input" value={en} onChange={(e) => setEn(e.target.value)} maxLength={60} />
        </Field>
        {error && <div className="mb-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold px-4 py-2.5">{error}</div>}
        <button className="btn-gold w-full !py-3.5" disabled={busy}>
          {busy ? '…' : t('save')}
        </button>
      </form>
    </Sheet>
  );
}

// Types (Sweater, Trouser, ...). Oldest first, so the newest type is last. Hiding a type hides everything inside it.
export default function OwnerTypes() {
  const { t, typeObj, errText } = useI18n();
  const { toast } = useUI();
  const [form, setForm] = useState(null);
  const { data, loading, reload } = useQuery('/types?all=1', { events: ['catalog:changed'] });

  const toggle = async (ty) => {
    try {
      await api(`/types/${ty.id}`, { method: 'PATCH', body: { hidden: !ty.hidden } });
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };
  const del = async (ty) => {
    if (!confirm(`${t('confirm_delete_type')}\n${typeObj(ty)}`)) return;
    try {
      await api(`/types/${ty.id}`, { method: 'DELETE' });
      toast(t('deleted'));
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };

  return (
    <div className="pb-6">
      <PageTitle
        back
        right={
          <button onClick={() => setForm('new')} className="btn-gold !py-2">
            <Icon name="plus" size={18} /> {t('new_type')}
          </button>
        }
      >
        {t('types_manage')}
      </PageTitle>
      <p className="px-4 pb-3 text-xs text-ink/55">{t('types_manage_hint')}</p>
      {loading && !data ? (
        <Spinner full />
      ) : !data || !data.length ? (
        <Empty icon="tag" title={t('no_types')} />
      ) : (
        <div className="px-3 space-y-2.5">
          {data.map((ty) => (
            <div key={ty.id} className={`card p-3 flex items-center gap-3 ${ty.hidden ? 'opacity-70' : ''}`}>
              <div className="w-14 h-14 shrink-0 rounded-2xl overflow-hidden bg-soft flex items-center justify-center text-ink/40">
                {ty.cover ? <img src={ty.cover} alt="" className="w-full h-full object-cover" /> : <Icon name="tag" size={24} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-ink truncate">{typeObj(ty)}</div>
                <div className="text-xs text-ink/55">
                  {ty.count} {t('products')}
                  {ty.hidden ? ` · ${t('hidden')}` : ''}
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button onClick={() => toggle(ty)} className="w-9 h-9 rounded-full bg-soft text-ink flex items-center justify-center" aria-label="toggle">
                  <Icon name={ty.hidden ? 'eye' : 'eyeOff'} size={17} />
                </button>
                <button onClick={() => setForm(ty)} className="w-9 h-9 rounded-full bg-soft text-ink flex items-center justify-center" aria-label="edit">
                  <Icon name="edit" size={17} />
                </button>
                <button onClick={() => del(ty)} className="w-9 h-9 rounded-full bg-red-50 text-red-500 flex items-center justify-center" aria-label="delete">
                  <Icon name="trash" size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {form && <TypeForm type={form === 'new' ? null : form} onClose={() => setForm(null)} />}
    </div>
  );
}
