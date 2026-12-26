// Dil listesi ve bayraklar. Arayüz çevirileri i18n.js içinde.
// flag: dil seçme penceresinde gösterilen bayrak; rtl: sağdan sola yazılan dil.
export const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', name: 'Português (BR)', flag: '🇧🇷' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'fil', name: 'Filipino', flag: '🇵🇭' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ms', name: 'Bahasa Melayu', flag: '🇲🇾' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', rtl: true },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'ur', name: 'اردو', flag: '🇵🇰', rtl: true },
];

export const LANG_CODES = LANGUAGES.map((l) => l.code);

/** Cihaz dili listede varsa o, yoksa İngilizce */
export function deviceLanguage() {
  const list =
    (typeof navigator !== 'undefined' &&
      (navigator.languages || [navigator.language])) ||
    [];
  for (const raw of list) {
    const code = String(raw || '')
      .toLowerCase()
      .split('-')[0];
    if (LANG_CODES.includes(code)) return code;
  }
  return 'en';
}
