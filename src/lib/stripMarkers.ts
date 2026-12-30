// The translation files mark school names inside Arabic texts with double braces.
// The markers are only for the translators and must never be shown to a parent.
// Pure function: no dependency, safe on null/undefined.
export function stripNameMarkers(text: string | null | undefined): string {
  if (!text) return ''
  return text.replace(/\{\{|\}\}/g, '')
}
