import { splitMarked } from '@/lib/i18n'

/** Renders 'Find *your school*' with the marked part in <span className={className}>. */
export default function Marked({ text, className }: { text: string; className: string }) {
  return (
    <>
      {splitMarked(text).map((p, i) => (p.on ? <span key={i} className={className}>{p.text}</span> : <span key={i} style={{ display: 'contents' }}>{p.text}</span>))}
    </>
  )
}
