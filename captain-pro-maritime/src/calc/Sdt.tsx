import { useApp, usePersist } from '../store'
import { Field, Panel, Readout, Segmented, Empty, Note } from '../components/ui'
import { readNum } from './useNum'
import { speed, distance, time } from '../lib/calc'
import { fmt, splitHours } from '../lib/num'

type Solve = 'speed' | 'distance' | 'time'
export function DurationFields({ d, h, m, set, t }: { d: string; h: string; m: string; set: (k: 'd' | 'h' | 'm', v: string) => void; t: (k: string) => string }) {
  const ed = readNum(d), eh = readNum(h), em = readNum(m)
  return (
    <div className="grid grid-cols-3 gap-2">
      <Field label={t('f.days')} value={d} onChange={v => set('d', v)} error={ed.e && t(ed.e)} inputMode="numeric" />
      <Field label={t('f.hours')} value={h} onChange={v => set('h', v)} error={eh.e && t(eh.e)} />
      <Field label={t('f.minutes')} value={m} onChange={v => set('m', v)} error={em.e && t(em.e)} />
    </div>
  )
}
export function durHours(d: string, h: string, m: string): number | null {
  const a = [readNum(d), readNum(h), readNum(m)]
  if (a.some(x => x.e) || a.every(x => x.v === null)) return null
  const [dv, hv, mv] = a.map(x => x.v ?? 0)
  return dv * 24 + hv + mv / 60
}
export function fmtDur(hours: number, t: (k: string) => string) {
  const { d, h, m } = splitHours(hours)
  return `${d ? d + ' ' + t('u.d') + ' ' : ''}${h} ${t('u.h')} ${String(m).padStart(2, '0')} ${t('u.min')}`
}

export default function Sdt() {
  const { t, lang } = useApp()
  const [s, setS] = usePersist('sdt', { solve: 'time' as Solve, kn: '', nm: '', d: '', h: '', m: '' })
  const set = (k: string, v: string) => setS({ ...s, [k]: v })
  const kn = readNum(s.kn), nm = readNum(s.nm), hrs = durHours(s.d, s.h, s.m)

  let out: JSX.Element = <Empty />
  let err: string | null = null
  if (s.solve === 'speed' && nm.v !== null && hrs !== null) {
    const r = speed(nm.v, hrs); r.ok ? (out = <Readout big label={t('sdt.speed')} value={fmt(r.value, 2, lang)} unit="kn" />) : (err = r.error)
  } else if (s.solve === 'distance' && kn.v !== null && hrs !== null) {
    const r = distance(kn.v, hrs); r.ok ? (out = <Readout big label={t('sdt.distance')} value={fmt(r.value, 1, lang)} unit="NM" />) : (err = r.error)
  } else if (s.solve === 'time' && kn.v !== null && nm.v !== null) {
    const r = time(nm.v, kn.v)
    r.ok ? (out = <Readout big label={t('sdt.time')} value={fmtDur(r.value, t)} sub={`${fmt(r.value, 2, lang)} ${t('hours')} · ${fmt(r.value / 24, 2, lang)} ${t('days')}`} />) : (err = r.error)
  }
  if (err) out = <Empty text={t(err)} />

  return (
    <Panel title={t('calc.sdt')}>
      <div className="mb-4">
        <Segmented label={t('sdt.solve')} value={s.solve} onChange={v => set('solve', v)}
          options={[{ v: 'speed', l: t('sdt.speed') }, { v: 'distance', l: t('sdt.distance') }, { v: 'time', l: t('sdt.time') }]} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-3 content-start">
          {s.solve !== 'speed' && <Field label={t('f.speed')} value={s.kn} onChange={v => set('kn', v)} error={kn.e && t(kn.e)} suffix="kn" />}
          {s.solve !== 'distance' && <Field label={t('f.distance')} value={s.nm} onChange={v => set('nm', v)} error={nm.e && t(nm.e)} suffix="NM" />}
          {s.solve !== 'time' && <DurationFields d={s.d} h={s.h} m={s.m} set={set} t={t} />}
        </div>
        <div aria-live="polite">{out}</div>
      </div>
      <Note>{t('calc.limit')}</Note>
    </Panel>
  )
}
