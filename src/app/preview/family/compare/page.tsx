'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Lock } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { schoolsAPI } from '@/lib/api'
import { useI18n } from '@/i18n/I18nProvider'
import SchoolThumb from '../../components/SchoolThumb'
import { Child, FamilyRow, FamilyTotals, SchoolCostInfo, familyTotals, num } from '../../lib/cost'
import { fetchCostInfo } from '../../lib/family'
import { toCostChild, useChildren } from '../../lib/children'
import { readParam, writeParam } from '../../lib/urlState'

// Family cost compare: the same children costed at two schools, line by line.
// ?a=<schoolID>&b=<schoolID> keeps the pair in the link.
// The children are the ones saved on the parent's account (the same list as My family),
// not the old device-only list: a signed-in parent's children were being missed.

type Opt = { schoolID: number; schoolName: string; schoolImgURL?: string }
type Side = 'a' | 'b'

// Renders "text <tag>inner</tag> text": the translator keeps one whole sentence, the tag marks the link.
function rich(s: string, tags: Record<string, (inner: string) => React.ReactNode>): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = /<(\w+)>(.*?)<\/\1>/g
  let last = 0
  let i = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index))
    const f = tags[m[1]]
    out.push(<Fragment key={i++}>{f ? f(m[2]) : m[2]}</Fragment>)
    last = m.index + m[0].length
  }
  if (last < s.length) out.push(s.slice(last))
  return out
}

// A child is "not listed" at a school when it publishes no fee for that grade
// (the maths then leaves the child out of the totals, or finds a tuition of 0).
const notListed = (r: FamilyRow | undefined): boolean => !r || !r.cost || r.notPublished || r.cost.tuition <= 0
const gapsOf = (t: FamilyTotals | null): string[] => (t ? t.rows.filter(notListed).map((r) => r.child.name) : [])

export default function FamilyComparePage() {
  const { t, lang } = useI18n()
  const { isAuthenticated, isLoading } = useAuth()
  const kids = useChildren(isAuthenticated)
  // a child with no grade yet (no birth month and no chosen grade) cannot be costed
  const children = useMemo(
    () => kids.children.map((c) => toCostChild(c, kids.children)).filter((c): c is Child => c !== null),
    [kids.children],
  )
  const noGrade = kids.children.length - children.length
  const [schools, setSchools] = useState<Opt[]>([])
  const [ids, setIds] = useState<Record<Side, number | null>>({ a: null, b: null })
  const [infos, setInfos] = useState<Record<Side, SchoolCostInfo | null>>({ a: null, b: null })
  const [loading, setLoading] = useState<Record<Side, boolean>>({ a: false, b: false })

  useEffect(() => { setIds({ a: Number(readParam('a')) || null, b: Number(readParam('b')) || null }) }, [])

  // no school A in the link: start from the first child's school, once the children have arrived
  useEffect(() => {
    if (!kids.loaded || readParam('a')) return
    const first = children.find((c) => c.schoolID != null)?.schoolID
    if (first) setIds((p) => (p.a ? p : { ...p, a: first }))
  }, [kids.loaded, children])

  // the school list follows the page language (names and images only are used here)
  useEffect(() => {
    let alive = true
    schoolsAPI.list(1, 200, lang).then((res) => {
      if (alive && res.success && res.data) {
        const list: Opt[] = (res.data.schools || []).map((s: any) => ({ schoolID: s.schoolID, schoolName: s.schoolName, schoolImgURL: s.schoolImgURL }))
        setSchools(list.sort((x, y) => x.schoolName.localeCompare(y.schoolName)))
      }
    }).catch(() => {})
    return () => { alive = false }
  }, [lang])

  useEffect(() => {
    if (!isAuthenticated) return
    let alive = true
    ;(['a', 'b'] as Side[]).forEach((side) => {
      const id = ids[side]
      if (!id || infos[side]?.schoolID === id) return
      setLoading((l) => ({ ...l, [side]: true }))
      fetchCostInfo(id, lang).then((info) => {
        if (!alive) return
        setInfos((p) => ({ ...p, [side]: info }))
        setLoading((l) => ({ ...l, [side]: false }))
      })
    })
    return () => { alive = false }
  }, [ids, isAuthenticated]) // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (side: Side, v: string) => {
    const id = Number(v) || null
    setIds((p) => ({ ...p, [side]: id }))
    if (!id) setInfos((p) => ({ ...p, [side]: null }))
    writeParam(side, id ? String(id) : null)
  }

  const a = infos.a, b = infos.b
  const imgOf = (id: number) => schools.find((x) => x.schoolID === id)?.schoolImgURL
  const ta = useMemo(() => (a ? familyTotals(children, { [a.schoolID]: a }, a.schoolID) : null), [children, a])
  const tb = useMemo(() => (b ? familyTotals(children, { [b.schoolID]: b }, b.schoolID) : null), [children, b])

  const listed = (x: typeof ta) => !!x?.rows.some((r) => r.cost?.hasExtras)
  const la = listed(ta), lb = listed(tb)

  // children a school has no fee for: their rows say "Not listed" and its total is incomplete
  const gapsA = gapsOf(ta), gapsB = gapsOf(tb)
  const partialA = gapsA.length > 0, partialB = gapsB.length > 0
  const anyPartial = partialA || partialB

  const rows = useMemo(() => {
    if (!ta || !tb) return []
    const pct = (x: NonNullable<typeof ta>) => (x.tuition ? Math.round(((x.perYear - x.tuition) / x.tuition) * 100) : 0)
    const tuitionOf = (r: FamilyRow | undefined): number | null => (notListed(r) ? null : r!.cost!.tuition)
    type Row = { label: string; a: number | null; b: number | null; suffix: string }
    const out: Row[] = [
      ...children.map((c, i) => ({ label: t('familyCompare.tuitionRow', { name: c.name, grade: c.grade }), a: tuitionOf(ta.rows[i]), b: tuitionOf(tb.rows[i]), suffix: '' })),
      { label: t('familyCompare.siblingDiscount'), a: ta.discount ? -ta.discount : 0, b: tb.discount ? -tb.discount : 0, suffix: '' },
      { label: t('familyCompare.extrasYear'), a: la ? ta.extras : null, b: lb ? tb.extras : null, suffix: '' },
      { label: t('familyCompare.oneTime'), a: la ? ta.oneTime : null, b: lb ? tb.oneTime : null, suffix: '' },
      { label: t('familyCompare.overTuition'), a: la ? pct(ta) : null, b: lb ? pct(tb) : null, suffix: '%' },
    ]
    return out
  }, [children, ta, tb, la, lb, t])

  const diff = ta && tb ? Math.abs(ta.perYear - tb.perYear) : 0
  const cheaper = ta && tb && !anyPartial && diff > 0 ? (ta.perYear < tb.perYear ? a : b) : null
  const verdict = anyPartial
    ? t('familyCompare.verdictPartial')
    : cheaper ? t('familyCompare.verdictCheaper', { school: cheaper.schoolName, amount: num(diff), currency: t('common.kwd') }) : t('familyCompare.verdictSame')

  const Pick = ({ side }: { side: Side }) => (
    <div>
      <label htmlFor={`fc-${side}`}>{t('familyCompare.schoolPick', { side: side.toUpperCase() })}</label>
      <select id={`fc-${side}`} name={`school${side.toUpperCase()}`} className="prev-select" value={ids[side] ?? ''} onChange={(e) => choose(side, e.target.value)}>
        <option value="">{t('familyCompare.chooseSchool')}</option>
        {schools.map((s) => <option key={s.schoolID} value={s.schoolID}>{s.schoolName}</option>)}
      </select>
    </div>
  )

  const familyLink = (c: string) => <Link href="/preview/family" style={{ color: 'var(--teal)', fontWeight: 700 }}>{c}</Link>

  return (
    <section className="prev-section" style={{ paddingTop: 26 }}>
      <div className="prev-c prev-fam">
        <Link href="/preview/family" className="prev-signin" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 12 }}><ArrowLeft size={16} /> {t('familyCompare.back')}</Link>
        <div className="prev-fam-head">
          <div>
            <h1 className="prev-h2">{t('familyCompare.title')}</h1>
            <p>{t('familyCompare.intro')}</p>
          </div>
        </div>

        {!isAuthenticated && (
          <div className="prev-note">
            <span className="prev-note-ic"><Lock size={18} /></span>
            <div className="prev-note-txt"><b>{t('familyCompare.signInTitle')}</b><p>{t('familyCompare.signInText')}</p></div>
            <Link href="/preview/login?next=/preview/family/compare" className="btnT">{t('familyCompare.signIn')}</Link>
          </div>
        )}

        <div className="prev-card"><div className="prev-fc-pick"><Pick side="a" /><Pick side="b" /></div></div>

        {!isAuthenticated ? null : isLoading || !kids.loaded ? (
          <div className="prev-spinner" />
        ) : kids.error ? (
          <div className="prev-card" style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 15.5 }} role="alert">
            {kids.error} {familyLink(t('familyCompare.openFamily'))}
          </div>
        ) : children.length === 0 ? (
          <div className="prev-card" style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 15.5 }}>
            {kids.children.length === 0
              ? <>{rich(t('familyCompare.addChildren'), { a: familyLink })}</>
              : <>{rich(t('familyCompare.needGrade'), { a: familyLink })}</>}
          </div>
        ) : loading.a || loading.b ? (
          <div className="prev-spinner" />
        ) : ta && tb && a && b ? (
          <div className="prev-card">
            <div style={{ overflowX: 'auto' }}>
              <table className="prev-fc-table">
                <thead><tr><th scope="col"><span className="sr-only">{t('familyCompare.tableLine')}</span></th><th scope="col"><SchoolThumb src={imgOf(a.schoolID)} name={a.schoolName} size={48} />{a.schoolName}</th><th scope="col"><SchoolThumb src={imgOf(b.schoolID)} name={b.schoolName} size={48} />{b.schoolName}</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label}>
                      <td>{r.label}</td>
                      <Cell v={r.a} other={r.b} suffix={r.suffix} />
                      <Cell v={r.b} other={r.a} suffix={r.suffix} />
                    </tr>
                  ))}
                  <tr className="total">
                    <td>{t('familyCompare.perYear', { currency: t('common.kwd') })}</td>
                    <td>{partialA ? <span className="v na">{t('familyCompare.incomplete')}</span> : <span className={`v${!anyPartial && ta.perYear < tb.perYear ? ' win' : ''}`}>{num(ta.perYear)}</span>}</td>
                    <td>{partialB ? <span className="v na">{t('familyCompare.incomplete')}</span> : <span className={`v${!anyPartial && tb.perYear < ta.perYear ? ' win' : ''}`}>{num(tb.perYear)}</span>}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <span className="prev-fc-verdict" aria-live="polite">{verdict}</span>
            {noGrade > 0 && <p className="prev-kid-note">{t('familyCompare.noGrade', { count: noGrade })}</p>}
            {[partialA && { s: a, names: gapsA }, partialB && { s: b, names: gapsB }].filter(Boolean).map((x) => {
              const { s, names } = x as { s: SchoolCostInfo; names: string[] }
              return <p key={s.schoolID} className="prev-kid-note">{t('familyCompare.gapNote', { school: s.schoolName, names: names.join(', ') })}</p>
            })}
            {[!la && a, !lb && b].filter(Boolean).map((s) => (
              <p key={(s as SchoolCostInfo).schoolID} className="prev-kid-note">{t('familyCompare.tuitionOnlyNote', { school: (s as SchoolCostInfo).schoolName })}</p>
            ))}
            <div className="prev-fc-3y">
              <div className="prev-cost-label">{t('familyCompare.threeYears')}</div>
              <div className="prev-kv"><span className="k">{a.schoolName}</span><span className="v">{partialA ? t('familyCompare.incomplete') : t('familyCompare.threeYearsValue', { amount: num(ta.firstYear + ta.perYear * 2), currency: t('common.kwd') })}</span></div>
              <div className="prev-kv"><span className="k">{b.schoolName}</span><span className="v">{partialB ? t('familyCompare.incomplete') : t('familyCompare.threeYearsValue', { amount: num(tb.firstYear + tb.perYear * 2), currency: t('common.kwd') })}</span></div>
            </div>
          </div>
        ) : (
          <div className="prev-card" style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 15.5 }}>{t('familyCompare.chooseTwo')}</div>
        )}
      </div>
    </section>
  )
}

function Cell({ v, other, suffix }: { v: number | null; other: number | null; suffix: string }) {
  const { t } = useI18n()
  if (v === null) return <td><span className="v na">{t('familyCompare.notListed')}</span></td>
  const win = other !== null && v < other
  return <td><span className={`v${win ? ' win' : ''}`}>{num(v)}{suffix}</span></td>
}
