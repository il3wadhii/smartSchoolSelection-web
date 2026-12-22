// Day / Night theme of the parents' site.
// One design ("Night city", the look of the phone app) in two palettes, both
// defined in night.css:
//   night — deep navy, navy cards, mint + amber accents
//   day   — the same design on a soft cool off-white, white cards, navy text
// Night is the default for new visitors; a choice made with the header toggle
// (or ?theme=day|night) is remembered in this browser and wins.
export type Look = 'day' | 'night'
export const LOOKS: Look[] = ['day', 'night']
const KEY = 'ssc-theme'
const EVT = 'ssc-theme-change'

export function readLook(): Look {
  if (typeof window === 'undefined') return 'night'
  try {
    const q = new URLSearchParams(window.location.search).get('theme') as Look | null
    if (q && LOOKS.includes(q)) { localStorage.setItem(KEY, q); return q }
    const s = localStorage.getItem(KEY) as Look | null
    if (s && LOOKS.includes(s)) return s
  } catch {}
  return 'night'
}

export const LOOK_BG: Record<Look, string> = { day: '#F4F7FC', night: '#060A1A' }

export function applyLook(look: Look) {
  const root = document.querySelector<HTMLElement>('.prev')
  if (root) root.setAttribute('data-look', look)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', LOOK_BG[look])
  try { localStorage.setItem(KEY, look) } catch {}
  window.dispatchEvent(new CustomEvent(EVT, { detail: look }))
}

export function onLook(fn: (l: Look) => void): () => void {
  const h = (e: Event) => fn((e as CustomEvent<Look>).detail)
  window.addEventListener(EVT, h)
  return () => window.removeEventListener(EVT, h)
}

/** Inline, runs before paint: picks the theme the same way readLook() does (without saving a ?theme= choice). */
export const THEME_BOOT_SCRIPT = `(function(){try{var r=document.currentScript.parentElement;var q=new URLSearchParams(location.search).get('theme');var s=null;try{s=localStorage.getItem('${KEY}')}catch(e){}var v=(q==='day'||q==='night')?q:(s==='day'||s==='night')?s:'night';r.setAttribute('data-look',v);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',v==='night'?'#060A1A':'#F4F7FC')}catch(e){}})()`
