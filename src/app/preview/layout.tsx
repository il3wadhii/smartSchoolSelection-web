import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import './preview.css'
import './glass.css'
import './night.css'
import PrevPortalBar from './components/PrevPortalBar'
import PrevHeader from './components/PrevHeader'
import PrevAssistant from './components/PrevAssistant'
import Skyline from './components/Skyline'
import { THEME_BOOT_SCRIPT } from './lib/look'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-poppins',
})

export const metadata: Metadata = {
  title: 'Smart School Selection — find the best school in Kuwait',
}

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`prev ${poppins.variable}`} data-look="night" suppressHydrationWarning>
      {/* picks day/night before first paint (saved choice or ?theme=; night by default) */}
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      <Skyline />
      <PrevPortalBar />
      <PrevHeader />
      <main>{children}</main>
      {/* footer is on the home page only (preview/page.tsx) */}
      <PrevAssistant />
    </div>
  )
}
