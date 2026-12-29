'use client'

import { GraduationCap, School, ShieldCheck } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'

// Slim portal switcher that sits above the parent-site header. Parents is the
// current site; Schools / Admin open the other two portals. URLs come from the
// environment (.env.production for the live site); defaults are the dev ports.
const SCHOOLS_URL = process.env.NEXT_PUBLIC_SCHOOLS_URL || 'http://localhost:3002'
const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3000'

export default function PrevPortalBar() {
  const { t } = useI18n()
  return (
    <div className="prev-portalbar">
      <div className="prev-c row">
        <span className="lbl">smartschoolselection.cloud</span>
        <nav className="tabs" aria-label={t('portal.nav')}>
          <span className="ptab on"><GraduationCap size={14} /> {t('portal.parents')}</span>
          <a className="ptab" href={SCHOOLS_URL}><School size={14} /> {t('portal.schools')}</a>
          <a className="ptab" href={ADMIN_URL}><ShieldCheck size={14} /> {t('portal.admin')}</a>
        </nav>
      </div>
    </div>
  )
}
