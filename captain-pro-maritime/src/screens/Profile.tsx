import { useState } from 'react'
import { Pencil, Plus, Ship, Check } from 'lucide-react'
import { useApp, VESSEL_FIELDS, validIMO, type Vessel, type VesselField } from '../store'
import { Btn, Field, Panel, Segmented, Select, Logo } from '../components/ui'
import { OFFSETS, offsetLabel } from '../lib/time'

const VL: Record<VesselField, [string, string, string?]> = {
  name: ['Nombre del buque', 'Vessel name'], imo: ['Número IMO', 'IMO number'], mmsi: ['MMSI', 'MMSI'], callSign: ['Distintivo de llamada', 'Call sign'],
  flag: ['Bandera', 'Flag'], portOfRegistry: ['Puerto de matrícula', 'Port of registry'], type: ['Tipo de buque', 'Vessel type'],
  dpClass: ['Clase DP', 'DP class'], classSociety: ['Sociedad de clasificación', 'Classification society'],
  gt: ['Arqueo bruto', 'Gross tonnage', 'GT'], nt: ['Arqueo neto', 'Net tonnage', 'NT'], dwt: ['Peso muerto', 'Deadweight', 't'],
  loa: ['Eslora total', 'LOA', 'm'], beam: ['Manga', 'Beam', 'm'], draft: ['Calado', 'Draft', 'm'],
  serviceSpeed: ['Velocidad de servicio', 'Service speed', 'kn'], maxSpeed: ['Velocidad máxima', 'Maximum speed', 'kn'],
  fuelCapacity: ['Capacidad de combustible', 'Fuel capacity', 'm³'], fwCapacity: ['Capacidad de agua dulce', 'Fresh water capacity', 'm³'],
  company: ['Compañía', 'Company'], master: ['Capitán', 'Master'],
}
const NUMERIC = new Set<VesselField>(['gt', 'nt', 'dwt', 'loa', 'beam', 'draft', 'serviceSpeed', 'maxSpeed', 'fuelCapacity', 'fwCapacity'])

function VesselForm({ initial, onSave, onCancel, onDelete }: { initial: Vessel; onSave: (v: Vessel) => void; onCancel: () => void; onDelete?: () => void }) {
  const { t, lang } = useApp()
  const [v, setV] = useState<Vessel>(initial)
  const [tried, setTried] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const errs: Partial<Record<VesselField, string>> = {}
  if (!v.name?.trim()) errs.name = t('v.nameReq')
  if (v.imo?.trim() && !validIMO(v.imo)) errs.imo = t('v.imoBad')
  if (v.mmsi?.trim() && !/^\d{9}$/.test(v.mmsi.trim())) errs.mmsi = t('v.mmsiBad')
  const submit = (e: React.FormEvent) => { e.preventDefault(); setTried(true); if (!Object.keys(errs).length) onSave(v) }
  return (
    <form onSubmit={submit} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {VESSEL_FIELDS.map(f => (
          <Field key={f} label={VL[f][lang === 'es' ? 0 : 1] + (f === 'name' ? ' *' : '')} value={v[f] ?? ''} suffix={VL[f][2]}
            onChange={x => setV({ ...v, [f]: x })} inputMode={NUMERIC.has(f) ? 'decimal' : f === 'imo' || f === 'mmsi' ? 'numeric' : 'text'}
            error={tried || (f !== 'name' && v[f]) ? errs[f] : null} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn type="submit">{t('v.save')}</Btn>
        <Btn kind="ghost" onClick={onCancel}>{t('v.cancel')}</Btn>
        {onDelete && <Btn kind={confirm ? 'danger' : 'ghost'} onClick={() => (confirm ? onDelete() : setConfirm(true))}>{t('v.delete')}</Btn>}
      </div>
      {confirm && <p role="alert" className="text-sm text-red-600">{t('v.confirmDel')}</p>}
    </form>
  )
}

export default function Profile() {
  const { t, lang, setLang, theme, setTheme, shipOffset, setShipOffset, vessels, setVessels, activeId, setActiveId, person, setPerson } = useApp()
  const [editing, setEditing] = useState<string | null>(null)
  const save = (v: Vessel) => {
    const exists = vessels.some(x => x.id === v.id)
    setVessels(exists ? vessels.map(x => (x.id === v.id ? v : x)) : [...vessels, v])
    if (!activeId || !exists && vessels.length === 0) setActiveId(v.id)
    setEditing(null)
  }
  const del = (id: string) => {
    const rest = vessels.filter(x => x.id !== id)
    setVessels(rest)
    if (activeId === id) setActiveId(rest[0]?.id ?? null)
    setEditing(null)
  }
  const newId = () => 'v' + Date.now().toString(36)

  return (
    <div className="grid gap-4">
      <h1 className="font-display text-3xl sm:text-4xl text-navy-900 dark:text-white leading-none">{t('pr.title')}</h1>

      <Panel title={t('pr.vessels')} right={editing === null && <Btn kind="ghost" onClick={() => setEditing('new')}><Plus size={18} />{t('v.new')}</Btn>}>
        {editing === 'new' ? (
          <VesselForm initial={{ id: newId(), master: person.name }} onSave={save} onCancel={() => setEditing(null)} />
        ) : (
          <ul className="grid gap-2">
            {vessels.length === 0 && <li className="text-slate-500 dark:text-slate-400">{t('noVessel')}</li>}
            {vessels.map(v => editing === v.id ? (
              <li key={v.id}><VesselForm initial={v} onSave={save} onCancel={() => setEditing(null)} onDelete={() => del(v.id)} /></li>
            ) : (
              <li key={v.id} className={'flex items-center gap-3 rounded-xl border p-3 ' + (v.id === activeId ? 'border-gold-500 bg-gold-300/10' : 'border-slate-200 dark:border-navy-800')}>
                <Ship className="text-navy-800 dark:text-gold-400 shrink-0" />
                <div className="flex-1">
                  <div className="font-semibold">{v.name}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 tnum">{[v.imo && 'IMO ' + v.imo, v.type, v.flag].filter(Boolean).join(' · ')}</div>
                </div>
                {v.id === activeId ? (
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold-700 dark:text-gold-300"><Check size={16} />{t('v.active')}</span>
                ) : (
                  <button type="button" onClick={() => setActiveId(v.id)} className="text-sm font-semibold underline min-h-11 px-2">{t('v.setActive')}</button>
                )}
                <button type="button" onClick={() => setEditing(v.id)} aria-label={t('v.edit')} className="size-11 grid place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-navy-800"><Pencil size={18} /></button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={t('pr.personal')}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('pr.name')} value={person.name ?? ''} onChange={name => setPerson({ ...person, name })} inputMode="text" />
          <Field label={t('pr.rank')} value={person.rank ?? ''} onChange={rank => setPerson({ ...person, rank })} inputMode="text" />
          <Field label={t('pr.nationality')} value={person.nationality ?? ''} onChange={nationality => setPerson({ ...person, nationality })} inputMode="text" />
          <Field label={t('pr.email')} type="email" value={person.email ?? ''} onChange={email => setPerson({ ...person, email })} inputMode="email" />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{t('pr.saved')}</p>
      </Panel>

      <Panel title={t('pr.prefs')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{t('pr.lang')}</div>
            <Segmented label={t('pr.lang')} value={lang} onChange={setLang} options={[{ v: 'es', l: 'Español' }, { v: 'en', l: 'English' }]} />
          </div>
          <div>
            <div className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{t('pr.theme')}</div>
            <Segmented label={t('pr.theme')} value={theme} onChange={setTheme}
              options={[{ v: 'light', l: t('pr.light') }, { v: 'dark', l: t('pr.dark') }, { v: 'system', l: t('pr.system') }]} />
          </div>
          <Select label={t('pr.shipOffset')} value={String(shipOffset)} onChange={v => setShipOffset(+v)}
            options={OFFSETS.map(o => ({ v: String(o), l: offsetLabel(o) }))} />
        </div>
      </Panel>

      <Panel title={t('pr.about')}>
        <div className="flex items-center gap-3 mb-3">
          <Logo size={48} />
          <div>
            <div className="font-display text-2xl leading-none">CAPTAIN PRO MARITIME</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">{t('pr.version')} {__APP_VERSION__} · {t('slogan')}</div>
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t('pr.disclaimer')}</p>
      </Panel>
    </div>
  )
}
