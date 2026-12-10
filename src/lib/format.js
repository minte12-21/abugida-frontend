export const fmtMoney = (n) => `${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })} ETB`;

export const fmtTime = (iso) => {
  try {
    return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Addis_Ababa' });
  } catch {
    return '';
  }
};

export const fmtShortDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'Africa/Addis_Ababa' });
  } catch {
    return '';
  }
};

// "last activity" label: time today, otherwise date
export function fmtLast(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const same = d.toDateString() === new Date().toDateString();
  return same ? fmtTime(iso) : fmtShortDate(iso);
}

export const homeFor = (role) => (role === 'owner' ? '/owner' : role === 'admin' ? '/admin' : '/');

export const isUrl = (s) => /^https?:\/\//i.test(String(s || ''));

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}
