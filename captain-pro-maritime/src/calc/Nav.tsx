import { useApp, usePersist } from '../store'
import { Field, Panel, Readout, Empty, Note } from '../components/ui'
import { parseCoord } from '../lib/coords'
import { greatCircle, rhumbLine } from '../lib/nav'
import { fmt } from '../lib/num'

const deg = (d: number) => d.toFixed(1).padStart(5, '0') + '°'

export default function Nav() {
  const { t, lang } = useApp()
  const [s, setS] = usePersist('nav', { lat1: '', lon1: '', lat2: '', lon2: '' })
  const set = (k: string, v: string) => setS({ ...s, [k]: v })
  const p = {
    lat1: s.lat1.trim() ? parseCoord(s.lat1, 'lat') : null, lon1: s.lon1.trim() ? parseCoord(s.lon1, 'lon') : null,
    lat2: s.lat2.trim() ? parseCoord(s.lat2, 'lat') : null, lon2: s.lon2.trim() ? parseCoord(s.lon2, 'lon') : null,
  }
  const e = (k: keyof typeof p) => { const r = p[k]; return r && !r.ok ? t(r.error) : null }
  const all = Object.values(p).every(r => r && r.ok)
  let out: JSX.Element = <Empty />
  if (all) {
    const [a, b, c, d] = (['lat1', 'lon1', 'lat2', 'lon2'] as const).map(k => (p[k] as { value: number }).value)
    const g = greatCircle(a, b, c, d), r = rhumbLine(a, b, c, d)
    const save = r.dist - g.dist
    out = (
      <div className="grid gap-2">
        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('nav.gc')}</div>
        <Readout big label={t('sdt.distance')} value={fmt(g.dist, 1, lang)} unit="NM" />
        <div className="grid grid-cols-2 gap-2">
          <Readout label={t('nav.initial')} value={deg(g.initial)} unit="T" />
          <Readout label={t('nav.final')} value={deg(g.final)} unit="T" />
        </div>
        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-2">{t('nav.rl')}</div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label={t('sdt.distance')} value={fmt(r.dist, 1, lang)} unit="NM" />
          <Readout label={t('nav.course')} value={deg(r.course)} unit="T" />
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-300 tnum">{t('nav.saving')}: {fmt(save, 1, lang)} NM ({fmt(r.dist ? (save / r.dist) * 100 : 0, 2, lang)} %)</div>
      </div>
    )
  }
  return (
    <Panel title={t('calc.nav')}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-3 content-start">
          <div className="text-sm font-semibold">{t('nav.from')}</div>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t('co.lat')} value={s.lat1} onChange={v => set('lat1', v)} error={e('lat1')} inputMode="text" placeholder="19 12.0 N" />
            <Field label={t('co.lon')} value={s.lon1} onChange={v => set('lon1', v)} error={e('lon1')} inputMode="text" placeholder="096 08.0 W" />
          </div>
          <div className="text-sm font-semibold">{t('nav.to')}</div>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t('co.lat')} value={s.lat2} onChange={v => set('lat2', v)} error={e('lat2')} inputMode="text" placeholder="28 09.0 N" />
            <Field label={t('co.lon')} value={s.lon2} onChange={v => set('lon2', v)} error={e('lon2')} inputMode="text" placeholder="015 25.0 W" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t('co.hint')}</p>
        </div>
        <div aria-live="polite">{out}</div>
      </div>
      <Note>{t('nav.limit')}</Note>
    </Panel>
  )
}
