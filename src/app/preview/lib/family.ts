// The parent's children for the family cost plan. Saved in this browser
// (localStorage) — same shape as the app, which keeps them on the phone.
// Signed-in parents now keep children on their account (see ./children.ts);
// this file still reads the old device list so it can be offered for import.
import { schoolsAPI } from '@/lib/api'
import { Child, SchoolCostInfo } from './cost'

const KEY = 'family_children_v1'
const SNOOZE_KEY = 'family_import_snooze_v1'
const EVT = 'ssc-family-change'
const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000

export function loadChildren(): Child[] {
  try {
    const raw = localStorage.getItem(KEY)
    const list = raw ? JSON.parse(raw) : []
    if (!Array.isArray(list)) return []
    return list
      .filter((c) => c && typeof c === 'object' && c.id != null && String(c.id) !== '')
      .map((c) => ({
        ...c,
        id: String(c.id),
        grade: typeof c.grade === 'string' ? c.grade : '',
        on: c.on && typeof c.on === 'object' ? c.on : {},
      })) as Child[]
  } catch {
    return []
  }
}

/**
 * Optional-fee switches safe to send to the API: only keys that are an
 * extraFeeID (1-10 digits) with a true/false value. Old device lists could also
 * hold label keys ("Bus"); those are dropped, never sent.
 */
export function sanitizeOn(on: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {}
  if (!on || typeof on !== 'object' || Array.isArray(on)) return out
  for (const [k, v] of Object.entries(on as Record<string, unknown>)) {
    if (/^\d{1,10}$/.test(k) && typeof v === 'boolean') out[k] = v
  }
  return out
}

export function saveChildren(children: Child[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(children))
    window.dispatchEvent(new Event(EVT))
  } catch {
    /* storage blocked — the plan still works for this visit */
  }
}

/** Forget the device-only children once they are safely on the account. */
export function clearDeviceChildren(): void {
  try {
    localStorage.removeItem(KEY)
    window.dispatchEvent(new Event(EVT))
  } catch {
    /* storage blocked */
  }
}

/** Forget only these device children (by id / clientKey); the rest stay. Returns what is left. */
export function removeDeviceChildren(ids: string[]): Child[] {
  const gone = new Set(ids)
  const left = loadChildren().filter((c) => !gone.has(c.id))
  if (left.length === 0) clearDeviceChildren()
  else saveChildren(left)
  return loadChildren()
}

/** "Not now" on the import card hides it for 30 days. */
export function importSnoozed(): boolean {
  try {
    return Number(localStorage.getItem(SNOOZE_KEY)) > Date.now()
  } catch {
    return false
  }
}
export function snoozeImport(): void {
  try {
    localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS))
  } catch {
    /* storage blocked */
  }
}

/** Re-read when another tab or page changes the plan. */
export function onChildrenChange(cb: () => void): () => void {
  const h = (e: Event) => { if (!(e instanceof StorageEvent) || e.key === KEY) cb() }
  window.addEventListener(EVT, h)
  window.addEventListener('storage', h)
  return () => { window.removeEventListener(EVT, h); window.removeEventListener('storage', h) }
}

export const newChildId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/**
 * Cost info for one school; null when fees are hidden (not signed in).
 * `lang` is the page language: only 'ar' is sent. It is typed unknown because
 * `ids.map(fetchCostInfo)` passes the array index there; anything but 'ar' is English.
 */
export async function fetchCostInfo(schoolID: number, lang?: unknown): Promise<SchoolCostInfo | null> {
  try {
    const res = await schoolsAPI.detail(schoolID, lang === 'ar' ? 'ar' : undefined)
    const d = res?.data
    if (!res?.success || !d || !d.gradeFees) return null
    return toCostInfo(d)
  } catch {
    return null
  }
}

export function toCostInfo(d: any): SchoolCostInfo {
  return {
    schoolID: d.schoolID,
    schoolName: d.schoolName,
    gradeFees: d.gradeFees || [],
    extraFees: d.extraFees || [],
    siblingDiscountPct: Number(d.siblingDiscountPct) || 0,
  }
}
