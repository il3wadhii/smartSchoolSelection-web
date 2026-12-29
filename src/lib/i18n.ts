// Pure helpers for the English / Arabic switch. No imports, no React, no browser
// globals: everything here is tested by src/lib/i18n.test.ts.
//
// Rules:
//  - Arabic is OFF unless the single setting (src/i18n/config.ts) turns it on;
//    when off, a stored or requested 'ar' is ignored and the page is English.
//  - A key whose Arabic value is empty (or starts with TODO) falls back to English.
//  - Plural keys end in .one / .other (Arabic may add .zero .two .few .many);
//    t('key', { count }) picks the form with Intl.PluralRules.
//  - Digits are always Western (0-9): every Intl call pins numberingSystem latn.

export type Lang = 'en' | 'ar'
export type Dict = Record<string, string>
export type Vars = Record<string, string | number | null | undefined>

export const LANG_KEY = 'ssc-lang'

export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'ar'
export const dirOf = (l: Lang): 'rtl' | 'ltr' => (l === 'ar' ? 'rtl' : 'ltr')

/** Which language to use: URL (?lang=) wins over the stored choice; English by default; always English when Arabic is off. */
export function pickLang(o: { enabled: boolean; query?: string | null; stored?: string | null }): Lang {
  if (!o.enabled) return 'en'
  if (isLang(o.query)) return o.query
  if (isLang(o.stored)) return o.stored
  return 'en'
}

/** The query string (with leading ?, or '') after switching to `lang`: ?lang=ar is added, ?lang= is removed for English; every other param is kept. */
export function searchWithLang(search: string, lang: Lang): string {
  const p = new URLSearchParams(search)
  if (lang === 'ar') p.set('lang', 'ar')
  else p.delete('lang')
  const qs = p.toString()
  return qs ? `?${qs}` : ''
}

/** {name} placeholders. Unknown or missing names are left as they are; inserted text is never scanned again. */
export function interpolate(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : undefined
    return v === undefined || v === null ? m : String(v)
  })
}

const filled = (v: string | undefined): v is string =>
  typeof v === 'string' && v.trim() !== '' && !/^TODO\b/.test(v.trim())

function countOf(vars?: Vars): number | null {
  const c = vars?.count
  if (typeof c === 'number' && Number.isFinite(c)) return c
  if (typeof c === 'string' && /^\d+$/.test(c)) return Number(c)
  return null
}

function candidates(key: string, count: number | null, lang: Lang): string[] {
  if (count === null) return [key]
  let cat = 'other'
  try { cat = new Intl.PluralRules(lang).select(count) } catch { /* keep other */ }
  return cat === 'other' ? [`${key}.other`, key] : [`${key}.${cat}`, `${key}.other`, key]
}

/** Text for `key`: Arabic when asked and filled in, else English, else the key itself. */
export function translate(en: Dict, ar: Dict, lang: Lang, key: string, vars?: Vars): string {
  const count = countOf(vars)
  let text: string | undefined
  if (lang === 'ar') text = candidates(key, count, 'ar').map((k) => ar[k]).find(filled)
  if (text === undefined) text = candidates(key, count, 'en').map((k) => en[k]).find(filled)
  return interpolate(text ?? key, vars)
}

// ── Numbers and dates: Western digits in both languages ────────────────────
export const numLocale = (l: Lang): string => (l === 'ar' ? 'ar-KW-u-nu-latn' : 'en-GB-u-nu-latn')
export const dateLocale = (l: Lang): string => (l === 'ar' ? 'ar-KW-u-ca-gregory-nu-latn' : 'en-GB-u-nu-latn')

/** Not a number (null, NaN, Infinity) gives '—', never '0'. */
export function formatNumber(v: number | null | undefined, lang: Lang, opts?: Intl.NumberFormatOptions): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—'
  return new Intl.NumberFormat(numLocale(lang), { ...opts, numberingSystem: 'latn' }).format(v === 0 ? 0 : v)
}

/** Date, ISO string or timestamp; an invalid date gives ''. */
export function formatDate(v: Date | string | number | null | undefined, lang: Lang, opts?: Intl.DateTimeFormatOptions): string {
  if (v === null || v === undefined || v === '') return ''
  const date = v instanceof Date ? v : new Date(v)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(dateLocale(lang), { ...opts, numberingSystem: 'latn' }).format(date)
}

// ── *marked* parts inside one translated sentence ──────────────────────────
// Translators keep the asterisks: 'Find and *compare* schools' -> three runs.
export function splitMarked(text: string): { text: string; on: boolean }[] {
  const out: { text: string; on: boolean }[] = []
  text.split('*').forEach((p, i) => { if (p !== '') out.push({ text: p, on: i % 2 === 1 }) })
  return out
}

/** The same, cut into words (for the animated home title); words inside *…* are flagged. */
export function markedWords(text: string): { text: string; on: boolean }[] {
  const out: { text: string; on: boolean }[] = []
  for (const run of splitMarked(text)) {
    for (const w of run.text.split(/\s+/)) if (w) out.push({ text: w, on: run.on })
  }
  return out
}

// ── Inline script: sets lang and dir before first paint (no flash of LTR) ──
// Put it as the first child of the element that carries class "prev" (it also
// sets lang/dir there, because rtl.css is scoped to .prev[dir="rtl"]) and in
// <head> of the root layout (sets <html> only).
export function langBootScript(enabled: boolean): string {
  return `(function(){try{var l='en';if(${enabled ? 'true' : 'false'}){var q=new URLSearchParams(location.search).get('lang');var s=null;try{s=localStorage.getItem('${LANG_KEY}')}catch(e){}l=(q==='ar'||q==='en')?q:(s==='ar'||s==='en')?s:'en'}var d=l==='ar'?'rtl':'ltr';var h=document.documentElement;h.lang=l;h.dir=d;var c=document.currentScript;var p=c&&c.parentElement;if(p&&p.classList&&p.classList.contains('prev')){p.lang=l;p.dir=d}}catch(e){}})()`
}
