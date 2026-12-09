import { useApp, usePersist } from '../store'
import { Field, Panel, Readout } from '../components/ui'
import { parseCoord, toDD, toDDM, toDMS, type Axis } from '../lib/coords'

function Block({ axis, value, onChange }: { axis: Axis; value: string; onChange: (v: string) => void }) {
  const { t } = useApp()
  const r = value.trim() ? parseCoord(value, axis) : null
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Field label={t(axis === 'lat' ? 'co.lat' : 'co.lon')} value={value} onChange={onChange} inputMode="text"
        error={r && !r.ok ? t(r.error) : null} hint={t('co.hint')} placeholder={axis === 'lat' ? '19 12.0 N' : '096 08.0 W'} />
      <div className="grid gap-2" aria-live="polite">
        {r && r.ok ? (
          <>
            <Readout label="DD" value={toDD(r.value, axis)} sub={r.value.toFixed(6)} />
            <Readout label="DDM" value={toDDM(r.value, axis)} />
            <Readout label="DMS" value={toDMS(r.value, axis)} />
          </>
        ) : <div className="rounded-xl border border-dashed border-slate-300 dark:border-navy-700 p-4 text-sm text-slate-500">DD · DDM · DMS</div>}
      </div>
    </div>
  )
}

export default function Coords() {
  const { t } = useApp()
  const [s, setS] = usePersist('coords', { lat: '', lon: '' })
  return (
    <Panel title={t('calc.coords')}>
      <div className="grid gap-6">
        <Block axis="lat" value={s.lat} onChange={lat => setS({ ...s, lat })} />
        <Block axis="lon" value={s.lon} onChange={lon => setS({ ...s, lon })} />
      </div>
    </Panel>
  )
}
