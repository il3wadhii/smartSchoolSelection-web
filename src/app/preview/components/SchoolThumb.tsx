'use client'
import { useState } from 'react'
import { getImageUrl } from '@/lib/api'

/** Small square picture of a school (its logo), for rows and table headers.
 *  Falls back to the school's initials when there is no picture or it fails. */
export default function SchoolThumb({ src, name, size = 40 }: { src?: string | null; name: string; size?: number }) {
  const [failed, setFailed] = useState(false)
  const url = getImageUrl(src)
  const initials = name.split(/\s+/).filter((w) => !/^(al|the)$/i.test(w.replace(/[-']/g, ''))).map((w) => w.replace(/^al-?/i, '')[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
  return url && !failed ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="prev-sthumb" src={url} alt="" width={size} height={size} style={{ width: size, height: size }} decoding="async" loading="lazy" onError={() => setFailed(true)} />
  ) : (
    <span className="prev-sthumb mono" style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} aria-hidden="true">{initials || '?'}</span>
  )
}
