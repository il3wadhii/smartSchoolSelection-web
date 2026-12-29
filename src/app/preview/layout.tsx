import type { Metadata } from 'next'
import { Poppins, Cairo } from 'next/font/google'
import './preview.css'
import './glass.css'
import './night.css'
import './trust.css'
import './rtl.css' // Arabic layer: must stay LAST (it overrides the four files above, only under dir="rtl")
import PrevPortalBar from './components/PrevPortalBar'
import PrevHeader from './components/PrevHeader'
import PrevFooter from './components/PrevFooter'
import PrevAssistant from './components/PrevAssistant'
import Skyline from './components/Skyline'
import { THEME_BOOT_SCRIPT } from './lib/look'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-poppins',
})

// Arabic face. The owner has not yet chosen between Cairo and IBM Plex Sans Arabic: Cairo for now.
// preload:false = English visitors never download it; the browser fetches it only when Arabic text is on the page.
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-cairo',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: 'Smart School Selection — find and compare schools in Kuwait',
}

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`prev ${poppins.variable} ${cairo.variable}`} data-look="night" suppressHydrationWarning>
      {/* picks day/night before first paint (saved choice or ?theme=; night by default) */}
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      <a href="#main" className="prev-skip">Skip to main content</a>
      <Skyline />
      <PrevPortalBar />
      <PrevHeader />
      <main id="main" tabIndex={-1}>{children}</main>
      {/* one footer for every preview page (links to Privacy, Terms, Cookies, Contact) */}
      <PrevFooter />
      <PrevAssistant />
    </div>
  )
}
