// Ethiopian calendar helpers (Julian Day Number based; same algorithm as the server).
const JD_OFFSET = 1723856;

export const ETH_MONTHS = {
  am: ['መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜን'],
  en: ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'],
};

const ethToJdn = (y, m, d) => JD_OFFSET + 365 + 365 * (y - 1) + Math.floor(y / 4) + 30 * m + d - 31;
function jdnToEth(jdn) {
  const r = (jdn - JD_OFFSET) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  return {
    y: 4 * Math.floor((jdn - JD_OFFSET) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460),
    m: Math.floor(n / 30) + 1,
    d: (n % 30) + 1,
  };
}
const gregToJdn = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588;

export const daysInEthMonth = (y, m) => (m < 13 ? 30 : y % 4 === 3 ? 6 : 5);

export function gregIsoToEth(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return jdnToEth(gregToJdn(y, m, d));
}

export const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Addis_Ababa' }).format(new Date());
export const todayEth = () => gregIsoToEth(todayIso());

export function fmtEth({ y, m, d }, lang = 'am') {
  return `${d} ${ETH_MONTHS[lang === 'en' ? 'en' : 'am'][m - 1]} ${y}`;
}
// "2019-3-28" (stored sold_eth)  ->  "28 ኅዳር 2019"
export function fmtEthStr(s, lang) {
  if (!s) return '';
  const [y, m, d] = s.split('-').map(Number);
  return fmtEth({ y, m, d }, lang);
}
// "2026-12-07" (gregorian ISO) -> Ethiopian text
export const fmtIsoAsEth = (iso, lang) => (iso ? fmtEth(gregIsoToEth(iso), lang) : '');
