import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import './gate.css'
import { THEME_BOOT_SCRIPT } from '../preview/lib/look'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-poppins',
})

// The gate never appears in search results and carries no school data.
export const metadata: Metadata = {
  title: 'Coming soon — Smart School Selection',
  robots: { index: false, follow: false },
}

export default function GateLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`gate-page ${poppins.variable}`} data-look="night" suppressHydrationWarning>
      {/* same Day/Night choice as the site (saved choice or ?theme=; Night by default), set before first paint */}
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      {children}
    </div>
  )
}
