import type { Metadata, Viewport } from 'next'
import { Nunito_Sans, Fraunces } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'
import { CompareProvider } from '@/contexts/CompareContext'
import { SavedProvider } from '@/contexts/SavedContext'
import SiteShell from '@/components/SiteShell'
import { I18nProvider } from '@/i18n/I18nProvider'
import { ARABIC_ENABLED } from '@/i18n/config'
import { langBootScript } from '@/lib/i18n'

const nunito = Nunito_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
})
const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fraunces',
})

export const metadata: Metadata = {
  title: 'Smart School Selection - Find the Right School in Kuwait',
  description:
    'Browse and compare schools in Kuwait: curriculum, languages, location, reviews — plus fees and seat availability with a free account.',
  keywords: ['school', 'education', 'kuwait', 'compare schools', 'school fees', 'seat availability'],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#E6F2EE',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // lang/dir are set before first paint by the boot script (and kept by I18nProvider); English/ltr when Arabic is off
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <script dangerouslySetInnerHTML={{ __html: langBootScript(ARABIC_ENABLED) }} />
      </head>
      <body className={`${nunito.variable} ${fraunces.variable} font-sans`}>
        <I18nProvider>
          <AuthProvider>
            <CompareProvider>
              <SavedProvider>
              <SiteShell>{children}</SiteShell>
              </SavedProvider>
            </CompareProvider>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  )
}
