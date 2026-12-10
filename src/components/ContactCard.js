'use client';
import Icon from './Icon';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';

// CHANGE THIS to your real Telegram channel link
const TG_CHANNEL = 'https://t.me/abugidayehitsanatlibsbet';
// Developer Telegram username
const DEV_USERNAME = 'mintedev';

// Texts for the new buttons (English / Amharic), so no dict.js change is needed
const TXT = {
  en: { join: 'Join our Telegram channel', joinSub: 'News, offers & new arrivals', dev: 'Developed by' },
  am: { join: 'የቴሌግራም ቻናላችንን ይቀላቀሉ', joinSub: 'ዜና፣ ቅናሾች እና አዳዲስ እቃዎች', dev: 'የተሰራው በ' },
};

export default function ContactCard() {
  const { t, lang } = useI18n();
  const x = TXT[lang] || TXT.en;
  const { data: s } = useQuery('/settings', { events: ['settings:changed'] });
  const st = s || {};
  return (
    <div className="mx-3 rounded-[28px] bg-surface border-2 border-gold/70 shadow-[0_8px_20px_rgba(166,124,0,.18)] p-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-soft text-ink flex items-center justify-center shrink-0">
          <Icon name="headset" size={26} />
        </div>
        <div className="min-w-0">
          <div className="font-extrabold text-ink text-lg leading-tight">{t('contact_us')}</div>
          <div className="text-xs text-ink/60">{t('here_to_help')}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-3 text-[13px] text-ink/80">
        <div className="flex items-start gap-2">
          <Icon name="clock" size={20} className="text-gold-deep shrink-0 mt-0.5" />
          <span className="leading-snug">{st.hours}</span>
        </div>
        <div className="flex items-start gap-2">
          <Icon name="pin" size={20} className="text-gold-deep shrink-0 mt-0.5" />
          <span className="leading-snug">{st.location}</span>
        </div>
      </div>

      {/* Call */}
      <a
        href={`tel:${(st.support_phone || '0934360761').replace(/\s+/g, '')}`}
        className="mt-3 flex items-center justify-center gap-3 rounded-2xl bg-gold-grad text-navy-dark py-3 font-bold shadow-lg active:scale-[.98] transition"
      >
        <Icon name="phone" size={22} />
        <span className="leading-tight text-left">
          <span className="block text-[11px] font-medium opacity-80">{t('call_us')}</span>
          <span className="block text-base font-extrabold tracking-wide">{st.support_phone || '0934360761'}</span>
        </span>
      </a>

      {/* Chat on Telegram */}
      {st.tg_username && (
        <a
          href={`https://t.me/Zekiii21`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8] text-white py-3 font-bold shadow-lg active:scale-[.98] transition"
        >
          <Icon name="telegram" size={24} />
          <span className="leading-tight text-left">
            <span className="block text-[11px] font-medium opacity-90">{t('chat_telegram')}</span>
            <span className="block text-base font-extrabold">{t('ask')}</span>
          </span>
        </a>
      )}

      {/* Join Telegram channel */}
      <a
        href={TG_CHANNEL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-3 rounded-2xl border-2 border-[#1D4ED8] text-[#1D4ED8] dark:text-[#38BDF8] dark:border-[#38BDF8] py-3 font-bold active:scale-[.98] transition"
      >
        <Icon name="telegram" size={24} />
        <span className="leading-tight text-left">
          <span className="block text-base font-extrabold">{x.join}</span>
          <span className="block text-[11px] font-medium opacity-80">{x.joinSub}</span>
        </span>
      </a>

      {/* Developer credit */}
      <div className="mt-4 text-center text-xs text-ink/55">
        {x.dev}{' '}
        <a
          href={`https://t.me/${DEV_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-ink/80 underline underline-offset-2"
        >
          Minte
        </a>
      </div>
    </div>
  );
}