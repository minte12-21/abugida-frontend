'use client';
import Icon from './Icon';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';

// CHANGE THIS to your real Telegram channel link
const TG_CHANNEL = 'https://t.me/abugidayehitsanatlibsbet';
// Developer company
const DEV_NAME = 'Micore Solutions';
const DEV_URL = 'https://micore-sol.vercel.app';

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
      <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-ink/65">
        <span>{x.dev}</span>
        <a
          href={DEV_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 -my-1 transition-all duration-300 hover:bg-[#2E9BDC]/10 hover:-translate-y-0.5 hover:shadow-[0_6px_14px_rgba(46,155,220,.25)] active:scale-95"
        >
          <img
            src="/logo-mark.png"
            alt="Micore Solutions"
            className="w-5 h-5 object-contain transition-transform duration-500 group-hover:scale-125 group-hover:-rotate-6"
          />
          <span className="relative text-[13px] font-extrabold text-ink transition-colors duration-300 group-hover:text-[#2E9BDC]">
            {DEV_NAME}
            <span className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#2E9BDC] to-[#F3DDB0] transition-transform duration-300 group-hover:scale-x-100" />
          </span>
        </a>
      </div>
    </div>
  );
}