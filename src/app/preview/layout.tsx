import type { Metadata } from 'next'
import { Poppins, Cairo } from 'next/font/google'
import './preview.css'
import './glass.css'
import './night.css'
import './trust.css'
import './rtl.css' // Arabic (right-to-left) layer: must stay LAST
import PrevPortalBar from './components/PrevPortalBar'
import PrevHeader from './components/PrevHeader'
import PrevFooter from './components/PrevFooter'
import PrevAssistant from './components/PrevAssistant'
import PrevSkip from './components/PrevSkip'
import Skyline from './components/Skyline'
import { THEME_BOOT_SCRIPT } from './lib/look'
import { ARABIC_ENABLED } from '@/i18n/config'
import { langBootScript } from '@/lib/i18n'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-poppins',
})

// Arabic face used by rtl.css (var(--font-cairo)). Only fetched when a page really uses Arabic glyphs.
// next/font needs literal values here (a variable such as ARABIC_ENABLED fails the build), so preload stays false.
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
      {/* sets lang + dir on <html> and on this wrapper before first paint (English / ltr when Arabic is off) */}
      <script dangerouslySetInnerHTML={{ __html: langBootScript(ARABIC_ENABLED) }} />
      <PrevSkip />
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
