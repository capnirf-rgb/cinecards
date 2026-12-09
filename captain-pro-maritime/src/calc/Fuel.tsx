import { useApp, usePersist } from '../store'
import { Field, Panel, Readout, Segmented, Empty, Note } from '../components/ui'
import { readNum } from './useNum'
import { fuelConsumption, endurance } from '../lib/calc'
import { fmt } from '../lib/num'
import { fmtDur } from './Sdt'

export function Fuel() {
  const { t, lang } = useApp()
  const [s, setS] = usePersist('fuel', { nm: '', kn: '', rate: '', unit: 'day' as 'day' | 'hour', res: '10' })
  const set = (k: string, v: string) => setS({ ...s, [k]: v })
  const nm = readNum(s.nm), kn = readNum(s.kn), rate = readNum(s.rate), res = readNum(s.res)
  let out: JSX.Element = <Empty />
  if (nm.v !== null && kn.v !== null && rate.v !== null) {
    const r = fuelConsumption(nm.v, kn.v, rate.v, s.unit === 'hour', res.v ?? 0)
    if (!r.ok) out = <Empty text={t(r.error)} />
    else {
      const x = r.value
      out = (
        <div className="grid gap-2">
          <Readout big label={t('fuel.total')} value={fmt(x.total, 1, lang)} unit="t" sub={`${t('fuel.base')} ${fmt(x.base, 1, lang)} t + ${t('fuel.resAmt')} ${fmt(x.reserve, 1, lang)} t`} />
          <div className="grid grid-cols-2 gap-2">
            <Readout label={t('fuel.dur')} value={fmtDur(x.hours, t)} />
            <Readout label={t('fuel.daily')} value={fmt(x.perDay, 2, lang)} unit="t/d" sub={`${t('fuel.hourly')} ${fmt(x.perHour, 3, lang)} t/h`} />
          </div>
        </div>
      )
    }
  }
  return (
    <Panel title={t('calc.fuel')}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-3 content-start">
          <Field label={t('f.distance')} value={s.nm} onChange={v => set('nm', v)} error={nm.e && t(nm.e)} suffix="NM" />
          <Field label={t('f.speed')} value={s.kn} onChange={v => set('kn', v)} error={kn.e && t(kn.e)} suffix="kn" />
          <Segmented label={t('fuel.rate')} value={s.unit} onChange={v => set('unit', v)} options={[{ v: 'day', l: t('fuel.perDay') }, { v: 'hour', l: t('fuel.perHour') }]} />
          <Field label={t('fuel.rate')} value={s.rate} onChange={v => set('rate', v)} error={rate.e && t(rate.e)} suffix={s.unit === 'day' ? 't/d' : 't/h'} />
          <Field label={t('fuel.reserve')} value={s.res} onChange={v => set('res', v)} error={res.e && t(res.e)} suffix="%" />
        </div>
        <div aria-live="polite">{out}</div>
      </div>
      <Note>{t('calc.limit')}</Note>
    </Panel>
  )
}

export function Endurance() {
  const { t, lang } = useApp()
  const [s, setS] = usePersist('end', { fuel: '', cons: '', kn: '', res: '10' })
  const set = (k: string, v: string) => setS({ ...s, [k]: v })
  const fuel = readNum(s.fuel), cons = readNum(s.cons), kn = readNum(s.kn), res = readNum(s.res)
  let out: JSX.Element = <Empty />
  if (fuel.v !== null && cons.v !== null && kn.v !== null) {
    const r = endurance(fuel.v, cons.v, kn.v, res.v ?? 0)
    if (!r.ok) out = <Empty text={t(r.error)} />
    else {
      const x = r.value
      out = (
        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2">
            <Readout big label={t('end.days')} value={fmtDur(x.days * 24, t)} />
            <Readout big label={t('end.nm')} value={fmt(x.nm, 0, lang)} unit="NM" />
          </div>
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">{t('end.withRes')}</div>
          <div className="grid grid-cols-2 gap-2">
            <Readout label={t('end.days')} value={fmtDur(x.daysRes * 24, t)} />
            <Readout label={t('end.nm')} value={fmt(x.nmRes, 0, lang)} unit="NM" />
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-300 tnum">{t('end.usable')}: {fmt(x.usable, 1, lang)} t · {t('fuel.resAmt')}: {fmt(x.reserve, 1, lang)} t</div>
        </div>
      )
    }
  }
  return (
    <Panel title={t('calc.end')}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-3 content-start">
          <Field label={t('end.fuel')} value={s.fuel} onChange={v => set('fuel', v)} error={fuel.e && t(fuel.e)} suffix="t" />
          <Field label={t('end.cons')} value={s.cons} onChange={v => set('cons', v)} error={cons.e && t(cons.e)} suffix="t/d" />
          <Field label={t('f.speed')} value={s.kn} onChange={v => set('kn', v)} error={kn.e && t(kn.e)} suffix="kn" />
          <Field label={t('end.res')} value={s.res} onChange={v => set('res', v)} error={res.e && t(res.e)} suffix="%" />
        </div>
        <div aria-live="polite">{out}</div>
      </div>
      <Note>{t('calc.limit')}</Note>
    </Panel>
  )
}
