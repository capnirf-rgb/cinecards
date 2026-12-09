import { useMemo } from 'react'
import { useApp, usePersist } from '../store'
import { Field, Panel, Readout, Select, Empty, Note } from '../components/ui'
import { readNum } from './useNum'
import { parseHHMM, wallToUtc, fmtOffset, fmtZone, offsetLabel, OFFSETS, zones, pad2 } from '../lib/time'
import { time as tTime, speed as tSpeed } from '../lib/calc'
import { fmt } from '../lib/num'
import { fmtDur } from './Sdt'

function today() { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` }
function nowHHMM() { const d = new Date(); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}` }
const offOpts = OFFSETS.map(o => ({ v: String(o), l: offsetLabel(o) + (o === 0 ? ' (UTC)' : '') }))

export default function Eta() {
  const { t, lang, shipOffset } = useApp()
  const [s, setS] = usePersist('eta', {
    date: today(), time: nowHHMM(), depOff: String(shipOffset), nm: '', kn: '', arrOff: String(shipOffset), port: '',
    rDate: '', rTime: '', rOff: String(shipOffset),
  })
  const set = (k: string, v: string) => setS({ ...s, [k]: v })
  const tz = useMemo(zones, [])
  const nm = readNum(s.nm), kn = readNum(s.kn)
  const mins = parseHHMM(s.time)
  const dep = mins === null ? null : wallToUtc(s.date, mins, +s.depOff)
  const timeErr = s.time.trim() && mins === null ? t('err.time') : null
  const portOk = !s.port.trim() || fmtZone(0, s.port.trim()) !== null

  let out: JSX.Element = <Empty />
  if (dep !== null && nm.v !== null && kn.v !== null) {
    const r = tTime(nm.v, kn.v)
    if (!r.ok) out = <Empty text={t(r.error)} />
    else {
      const eta = dep + r.value * 3600000
      const port = s.port.trim() && portOk ? fmtZone(eta, s.port.trim()) : null
      out = (
        <div className="grid gap-2">
          <Readout big label={t('eta.utc')} value={fmtOffset(eta, 0)} unit="UTC" />
          <Readout label={t('eta.ship')} value={fmtOffset(eta, +s.arrOff)} sub={offsetLabel(+s.arrOff)} />
          {port && <Readout label={t('eta.port')} value={port.text} sub={`${s.port.trim()} · ${port.offset}`} />}
          <Readout label={t('eta.sailing')} value={fmtDur(r.value, t)} sub={`${fmt(r.value, 2, lang)} ${t('hours')}`} />
        </div>
      )
    }
  }

  const rMins = parseHHMM(s.rTime)
  const rArr = rMins === null || !s.rDate ? null : wallToUtc(s.rDate, rMins, +s.rOff)
  let req: JSX.Element = <Empty />
  if (dep !== null && rArr !== null && nm.v !== null) {
    const hrs = (rArr - dep) / 3600000
    if (hrs <= 0) req = <Empty text={t('eta.late')} />
    else {
      const r = tSpeed(nm.v, hrs)
      req = r.ok ? <Readout big label={t('eta.reqSpeed')} value={fmt(r.value, 2, lang)} unit="kn" sub={`${t('eta.sailing')}: ${fmtDur(hrs, t)}`} /> : <Empty text={t(r.error)} />
    }
  }

  return (
    <div className="grid gap-4">
      <Panel title={t('calc.eta')}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-3 content-start">
            <div className="text-sm font-semibold">{t('eta.dep')}</div>
            <div className="grid grid-cols-2 gap-2">
              <Field label={t('eta.date')} type="date" value={s.date} onChange={v => set('date', v)} inputMode="text" error={!s.date ? t('err.date') : null} />
              <Field label={t('eta.time')} value={s.time} onChange={v => set('time', v)} inputMode="numeric" placeholder="HH:MM" error={timeErr} />
            </div>
            <Select label={t('eta.depZone')} value={s.depOff} onChange={v => set('depOff', v)} options={offOpts} />
            <div className="grid grid-cols-2 gap-2">
              <Field label={t('f.distance')} value={s.nm} onChange={v => set('nm', v)} error={nm.e && t(nm.e)} suffix="NM" />
              <Field label={t('f.speed')} value={s.kn} onChange={v => set('kn', v)} error={kn.e && t(kn.e)} suffix="kn" />
            </div>
            <Select label={t('eta.shipZone')} value={s.arrOff} onChange={v => set('arrOff', v)} options={offOpts} />
            <Field label={t('eta.portZone')} value={s.port} onChange={v => set('port', v)} inputMode="text" list="tz-list"
              placeholder="Europe/Amsterdam" hint={t('eta.portHint')} error={portOk ? null : t('err.zone')} />
            <datalist id="tz-list">{tz.map(z => <option key={z} value={z} />)}</datalist>
          </div>
          <div aria-live="polite">{out}</div>
        </div>
      </Panel>
      <Panel title={t('eta.req')}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-3 content-start">
            <div className="text-sm font-semibold">{t('eta.reqArr')}</div>
            <div className="grid grid-cols-2 gap-2">
              <Field label={t('eta.date')} type="date" value={s.rDate} onChange={v => set('rDate', v)} inputMode="text" />
              <Field label={t('eta.time')} value={s.rTime} onChange={v => set('rTime', v)} inputMode="numeric" placeholder="HH:MM"
                error={s.rTime.trim() && rMins === null ? t('err.time') : null} />
            </div>
            <Select label={t('eta.reqZone')} value={s.rOff} onChange={v => set('rOff', v)} options={offOpts} />
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('eta.reqUses')}</p>
          </div>
          <div aria-live="polite">{req}</div>
        </div>
        <Note>{t('calc.limit')}</Note>
      </Panel>
    </div>
  )
}
