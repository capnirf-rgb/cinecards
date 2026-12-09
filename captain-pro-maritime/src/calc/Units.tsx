import { useApp, usePersist } from '../store'
import { Field, Panel, Select, Segmented } from '../components/ui'
import { readNum } from './useNum'
import { UNITS, convert, type Group } from '../lib/units'
import { fmt } from '../lib/num'

const LABEL: Record<string, [string, string]> = {
  nm: ['millas náuticas (NM)', 'nautical miles (NM)'], km: ['kilómetros', 'kilometres'], m: ['metros', 'metres'], ft: ['pies', 'feet'],
  mi: ['millas terrestres', 'statute miles'], cable: ['cables (0,1 NM)', 'cables (0.1 NM)'], fathom: ['brazas', 'fathoms'], yd: ['yardas', 'yards'],
  kn: ['nudos', 'knots'], kmh: ['km/h', 'km/h'], ms: ['m/s', 'm/s'], mph: ['mph', 'mph'],
  t: ['toneladas métricas', 'metric tonnes'], kg: ['kilogramos', 'kilograms'], lb: ['libras', 'pounds'], lt: ['toneladas largas', 'long tons'], st: ['toneladas cortas', 'short tons'],
  l: ['litros', 'litres'], m3: ['metros cúbicos', 'cubic metres'], usgal: ['galones EE. UU.', 'US gallons'], impgal: ['galones imperiales', 'imperial gallons'], bbl: ['barriles de petróleo', 'oil barrels'],
  c: ['°C', '°C'], f: ['°F', '°F'], k: ['K', 'K'],
  hpa: ['hPa', 'hPa'], mbar: ['mbar', 'mbar'], kpa: ['kPa', 'kPa'], bar: ['bar', 'bar'], psi: ['psi', 'psi'], inhg: ['inHg', 'inHg'], mmhg: ['mmHg', 'mmHg'], atm: ['atm', 'atm'],
}
const GROUPS: Group[] = ['length', 'speed', 'mass', 'volume', 'temp', 'pressure']

export default function Units() {
  const { t, lang } = useApp()
  const [s, setS] = usePersist('units', { g: 'length' as Group, v: '1', from: 'nm' })
  const val = readNum(s.v)
  const lbl = (id: string) => LABEL[id][lang === 'es' ? 0 : 1]
  return (
    <Panel title={t('calc.units')}>
      <div className="mb-4 overflow-x-auto">
        <Segmented label={t('calc.units')} value={s.g} onChange={g => setS({ g, v: s.v, from: UNITS[g][0].id })}
          options={GROUPS.map(g => ({ v: g, l: t('u.' + g) }))} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-3 content-start">
          <Field label={t('u.value')} value={s.v} onChange={v => setS({ ...s, v })} error={val.e && t(val.e)} />
          <Select label={t('u.from')} value={s.from} onChange={from => setS({ ...s, from })} options={UNITS[s.g].map(u => ({ v: u.id, l: lbl(u.id) }))} />
        </div>
        <div aria-live="polite">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">{t('u.all')}</div>
          <ul className="rounded-xl overflow-hidden border border-navy-800 divide-y divide-navy-800 bg-navy-900 text-white">
            {UNITS[s.g].filter(u => u.id !== s.from).map(u => {
              const r = val.v === null ? null : convert(s.g, val.v, s.from, u.id)
              return (
                <li key={u.id} className="flex items-baseline justify-between gap-3 px-4 py-2.5">
                  <span className="text-sm text-slate-300">{lbl(u.id)}</span>
                  <span className="font-display text-2xl tnum whitespace-nowrap">
                    {val.v === null ? '—' : r === null ? <span className="text-base text-red-300">{t('err.absZero')}</span> : fmt(r, Math.abs(r) < 1 ? 6 : 4, lang)}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </Panel>
  )
}
