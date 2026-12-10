'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { Empty, Lightbox, Spinner, StatusBadge } from './ui';
import { api, uploadFiles } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';
import { fmtTime } from '@/lib/format';

// Telegram-style conversation. Oldest at the top, newest at the bottom.
// My messages: solid navy + bold text.  The other side: faded background + normal text.
// (so it reads the opposite way for the owner than for the customer).
// Only the owner can delete messages or single images.
export default function Chat({ threadId }) {
  const { user } = useAuth();
  const { t, name, typeObj, errText } = useI18n();
  const { toast } = useUI();
  const path = threadId ? `/messages/thread/${threadId}` : '/messages/mine';
  const { data: msgs, loading, reload } = useQuery(path, { events: ['message:new', 'message:deleted', 'message:updated'] });
  const isOwner = user.role === 'owner';

  const list = useRef(null);
  const stick = useRef(true);
  const seen = useRef(0);
  const fileInput = useRef(null);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]); // [{ file, url }]
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(null);

  const toBottom = (smooth) => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  };
  useEffect(() => {
    if (!msgs) return;
    if (stick.current || msgs.length > seen.current) toBottom(seen.current > 0);
    seen.current = msgs.length;
  }, [msgs]);

  async function send() {
    if (busy || (!text.trim() && !files.length)) return;
    setBusy(true);
    try {
      const images = files.length ? await uploadFiles(files.map((f) => f.file), 'chat') : [];
      await api('/messages', { method: 'POST', body: { text: text.trim() || null, images, thread_id: threadId } });
      files.forEach((f) => URL.revokeObjectURL(f.url));
      setText('');
      setFiles([]);
      stick.current = true;
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    } finally {
      setBusy(false);
    }
  }

  function pick(e) {
    const chosen = [...e.target.files].slice(0, 10 - files.length).map((file) => ({ file, url: URL.createObjectURL(file) }));
    e.target.value = '';
    setFiles((s) => [...s, ...chosen]);
  }

  const del = async (m) => {
    if (!confirm(t('confirm_delete_msg'))) return;
    try {
      await api(`/messages/${m.id}`, { method: 'DELETE' });
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };
  const delImage = async (m, url) => {
    if (!confirm(t('confirm_delete_img'))) return;
    try {
      await api(`/messages/${m.id}/remove-image`, { method: 'POST', body: { url } });
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };
  const setStatus = async (orderId, status) => {
    try {
      await api(`/orders/${orderId}/status`, { method: 'PATCH', body: { status } });
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };

  function Images({ m, mine }) {
    const imgs = m.images || [];
    if (!imgs.length) return null;
    return (
      <div className={`grid gap-1 ${imgs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} ${m.body && m.kind !== 'order' ? 'mb-1.5' : ''}`}>
        {imgs.map((src) => (
          <div key={src} className="relative">
            <img
              src={src}
              alt=""
              onClick={() => setZoom(src)}
              onLoad={() => stick.current && toBottom(false)}
              className={`w-full rounded-xl object-cover cursor-zoom-in ${imgs.length === 1 ? 'max-h-72' : 'aspect-square'}`}
            />
            {isOwner && (
              <button onClick={() => delImage(m, src)} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center" aria-label="delete image">
                <Icon name="x" size={13} />
              </button>
            )}
          </div>
        ))}
      </div>
    );
  }

  function Bubble({ m }) {
    const mine = m.sender_id === user.id;
    const order = m.kind === 'order' && m.meta;
    const note = order ? m.body.split('\n\n').slice(1).join('\n\n') : '';
    return (
      <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
        <div
          className={`max-w-[82%] px-3 py-2 rounded-2xl shadow-sm text-[15px] break-words ${
            mine ? 'bg-navy text-white font-bold rounded-br-md' : 'bg-soft text-ink/75 font-normal rounded-bl-md border border-ink/10'
          }`}
        >
          {order ? (
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-extrabold">🛒 {t('order')}</span>
                <StatusBadge status={m.meta.status} />
              </div>
              <ul className="space-y-0.5 mb-2">
                {m.meta.items.map((it, i) => (
                  <li key={i} className="text-[14px]">
                    • {name(it)} × {it.qty} <span className="opacity-60 text-xs">({t('g_' + it.gender)})</span>
                  </li>
                ))}
              </ul>
              {Images({ m, mine })}
              {note && <div className="mt-1.5 whitespace-pre-line">{note}</div>}
              {isOwner && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {['confirmed', 'delivered', 'cancelled'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatus(m.meta.orderId, s)}
                      disabled={m.meta.status === s}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${m.meta.status === s ? 'bg-white/30 border-transparent opacity-60' : 'bg-surface text-ink border-white'}`}
                    >
                      {t('st_' + s)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {Images({ m, mine })}
              {m.body && <div className="whitespace-pre-line">{m.body}</div>}
            </>
          )}
          <div className={`flex items-center justify-end gap-2 mt-1 text-[10px] ${mine ? 'text-white/70' : 'text-ink/45'} font-normal`}>
            {isOwner && (
              <button onClick={() => del(m)} aria-label="delete message" className="hover:text-red-500">
                <Icon name="trash" size={13} />
              </button>
            )}
            {fmtTime(m.created_at)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-soft">
      <div
        ref={list}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
        }}
        className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-2"
      >
        {loading && !msgs ? (
          <Spinner full />
        ) : !msgs || !msgs.length ? (
          <Empty icon="chat" title={t('no_messages')} text={t('say_hello')} />
        ) : (
          msgs.map((m) => <div key={m.id}>{Bubble({ m })}</div>)
        )}
      </div>

      {files.length > 0 && (
        <div className="shrink-0 flex gap-2 overflow-x-auto no-scrollbar px-3 pt-2 bg-surface border-t border-ink/10">
          {files.map((f, i) => (
            <div key={f.url} className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden">
              <img src={f.url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => {
                  URL.revokeObjectURL(f.url);
                  setFiles((s) => s.filter((_, j) => j !== i));
                }}
                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center"
              >
                <Icon name="x" size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="shrink-0 flex items-end gap-2 p-2.5 bg-surface border-t border-ink/10">
        <button onClick={() => fileInput.current && fileInput.current.click()} className="w-11 h-11 shrink-0 rounded-full bg-soft text-ink flex items-center justify-center" aria-label="attach images">
          <Icon name="image" size={22} />
        </button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={pick} />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={1}
          maxLength={4000}
          placeholder={files.length ? t('add_caption') : t('type_message')}
          className="flex-1 min-w-0 resize-none max-h-28 rounded-2xl border border-ink/15 bg-surface px-4 py-2.5 text-ink outline-none focus:border-gold focus:ring-2 focus:ring-gold/40"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(pointer:fine)').matches) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button onClick={send} disabled={busy || (!text.trim() && !files.length)} className="w-11 h-11 shrink-0 rounded-full bg-gold-grad text-navy-dark flex items-center justify-center shadow disabled:opacity-50" aria-label="send">
          {busy ? <Spinner size={20} /> : <Icon name="send" size={20} />}
        </button>
      </div>
      <Lightbox src={zoom} onClose={() => setZoom(null)} />
    </div>
  );
}
