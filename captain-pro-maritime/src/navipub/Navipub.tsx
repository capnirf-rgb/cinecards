import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2, Save, Copy, Download, Printer, AlertTriangle, Map } from 'lucide-react'
import { useApp, usePersist } from '../store'
import { Badge, Btn, Panel, Readout } from '../components/ui'
import { PORTS, REGIONS, VERIFIED_ON, type Product, type Kind } from './data'
import { plan, toCsv, type Plan } from './route'
import { fmt } from '../lib/num'

type Tab = 'route' | 'charts' | 'pubs' | 'regs' | 'req' | 'saved'
type Cls = 'req' | 'rec' | 'pending'
const cls = (p: Product): Cls => (p.check ? 'pending' : p.level)
const SINGLE = import.meta.env.MODE === 'single'

function useL() {
  const { lang } = useApp()
  return (es: string, en: string) => (lang === 'es' ? es : en)
}

const KIND: Record<Kind, [string, string]> = {
  paper: ['Cartas de papel ADMIRALTY', 'ADMIRALTY paper charts'], sd: ['Sailing Directions (derroteros)', 'Sailing Directions'],
  all: ['List of Lights (libro de faros)', 'List of Lights and Fog Signals'], alrs: ['ADMIRALTY List of Radio Signals', 'ADMIRALTY List of Radio Signals'],
  tides: ['Tablas de mareas', 'Tide Tables'], routeing: ['Routeing charts y guías', 'Routeing charts and guides'],
  general: ['Publicaciones generales', 'General publications'], us: ['Estados Unidos: CFR y publicaciones', 'United States: CFR and publications'],
}

function ClsBadge({ c }: { c: Cls }) {
  const L = useL()
  const m = { req: ['Requerida', 'Required', 'bg-navy-900 text-gold-300 dark:bg-gold-500 dark:text-navy-950'],
    rec: ['Recomendada', 'Recommended', 'bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-200'],
    pending: ['Pendiente de verificar', 'Pending verification', 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'] }[c]
  return <span className={'inline-block text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ' + m[2]}>{L(m[0], m[1])}</span>
}

function Card({ p, pl }: { p: Product; pl: Plan }) {
  const L = useL()
  const { lang } = useApp()
  const c = cls(p)
  const regs = (p.regions ?? []).filter(r => pl.regions.includes(r)).map(r => REGIONS.find(x => x.id === r)![lang])
  const ports = (p.ports ?? []).map(id => PORTS.find(x => x.id === id)).filter(x => x && pl.ports.includes(x)).map(x => x!.name)
  const where = p.always || p.usOnly ? L('Toda la travesía', 'Whole passage') : [...ports, ...regs].join(' · ')
  const why = c === 'req' ? L('Cubre la ruta prevista. SOLAS V/19.2.1.4 exige cartas y publicaciones náuticas adecuadas y actualizadas (V/27) para planificar y mostrar la derrota.',
    'Covers the intended route. SOLAS V/19.2.1.4 requires adequate and up-to-date (V/27) nautical charts and publications to plan and display the route.')
    : c === 'rec' ? L('Útil para la planificación; no se ha establecido una obligación específica.', 'Useful for planning; no specific obligation established.')
    : L('El número está verificado, pero falta confirmar su cobertura o su aplicación a esta ruta.', 'The number is verified, but its coverage or applicability to this route is still unconfirmed.')
  const pend = L('Pendiente de verificar', 'Pending verification')
  return (
    <li className="rounded-xl border border-slate-200 dark:border-navy-800 bg-white dark:bg-navy-900 p-3 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="font-display text-2xl leading-none text-navy-900 dark:text-white tnum">{p.number}</div>
        <ClsBadge c={c} />
      </div>
      <div className="font-semibold mt-1">{p.title}</div>
      {p.note && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{p.note[lang]}</p>}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-sm mt-2">
        <dt className="text-slate-500">{L('Emisor', 'Issuer')}</dt><dd>{p.issuer}</dd>
        {p.scale && <><dt className="text-slate-500">{L('Escala', 'Scale')}</dt><dd className="tnum">{p.scale}</dd></>}
        <dt className="text-slate-500">{L('Edición', 'Edition')}</dt><dd>{pend} (NP131)</dd>
        <dt className="text-slate-500">{L('Tramo', 'Leg')}</dt><dd>{where}</dd>
        <dt className="text-slate-500">{L('Motivo', 'Reason')}</dt><dd>{why}</dd>
        <dt className="text-slate-500">{L('Fuente', 'Source')}</dt><dd>{p.source} · {L('verificado', 'verified')} {VERIFIED_ON}</dd>
      </dl>
      <a href={p.url} target="_blank" rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 min-h-11 text-sm font-semibold text-navy-800 dark:text-gold-300 underline underline-offset-2">
        <ExternalLink size={16} />{L('Ver ficha en el catálogo', 'Open catalogue page')}
      </a>
      <div className="text-xs text-slate-500 dark:text-slate-400 break-all">{p.url}</div>
    </li>
  )
}

function Group({ kinds, pl }: { kinds: Kind[]; pl: Plan }) {
  const { lang } = useApp()
  const order: Record<Cls, number> = { req: 0, pending: 1, rec: 2 }
  return (
    <div className="grid gap-5">
      {kinds.map(k => {
        const items = pl.products.filter(p => p.kind === k).sort((a, b) => order[cls(a)] - order[cls(b)])
        if (!items.length) return null
        return (
          <section key={k}>
            <h3 className="font-display text-xl text-navy-900 dark:text-gold-300 mb-2">{KIND[k][lang === 'es' ? 0 : 1]} <span className="text-slate-500 text-base">({items.length})</span></h3>
            <ul className="grid gap-2 lg:grid-cols-2">{items.map(p => <Card key={p.id} p={p} pl={pl} />)}</ul>
          </section>
        )
      })}
    </div>
  )
}

function PortInput({ value, onChange, label }: { value: string; onChange: (id: string) => void; label: string }) {
  const L = useL()
  const cur = PORTS.find(p => p.id === value)
  const [text, setText] = useState(cur ? `${cur.name} — ${cur.locode}` : '')
  const match = (s: string) => PORTS.find(p => `${p.name} — ${p.locode}`.toLowerCase() === s.trim().toLowerCase()
    || p.locode.replace(' ', '').toLowerCase() === s.trim().replace(' ', '').toLowerCase() || p.name.toLowerCase() === s.trim().toLowerCase())
  const m = text.trim() ? match(text) : null
  return (
    <label className="block flex-1">
      <span className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</span>
      <input list="np-ports" value={text} placeholder={L('Escribe el puerto o UN/LOCODE', 'Type the port or UN/LOCODE')}
        onChange={e => { setText(e.target.value); const p = match(e.target.value); onChange(p ? p.id : '') }}
        className="w-full h-11 rounded-lg border bg-white dark:bg-navy-950 px-3 text-base outline-none border-slate-300 dark:border-navy-700 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30" />
      {text.trim() && !m && <span className="block text-sm text-amber-700 dark:text-amber-300 mt-1">{L('Puerto aún sin datos verificados en NAVIPUB.', 'Port not yet verified in NAVIPUB.')}</span>}
      {m && <span className="block text-xs text-slate-500 mt-1 tnum">{m.country} · {m.locode} · {m.lat.toFixed(2)}°, {m.lon.toFixed(2)}°</span>}
    </label>
  )
}

export default function Navipub() {
  const L = useL()
  const { lang, vessels, activeId, person } = useApp()
  const [tab, setTab] = usePersist<Tab>('np.tab', 'route')
  const [route, setRoute] = usePersist<string[]>('np.route', ['veracruz', 'laspalmas', 'rotterdam'])
  const [saved, setSaved] = usePersist<{ name: string; ports: string[]; at: string }[]>('np.saved', [])
  const [qty, setQty] = usePersist<Record<string, number>>('np.qty', {})
  const [obs, setObs] = usePersist<string>('np.obs', '')
  const [msg, setMsg] = useState('')
  const [key, setKey] = useState(0) // reinicia los campos al cargar una ruta guardada
  const pl = useMemo(() => (route.every(Boolean) ? plan(route) : null), [route])
  const vessel = vessels.find(v => v.id === activeId)

  const setAt = (i: number, id: string) => setRoute(route.map((x, j) => (j === i ? id : x)))
  const move = (i: number, d: number) => { const r = [...route]; [r[i], r[i + d]] = [r[i + d], r[i]]; setRoute(r); setKey(k => k + 1) }
  const del = (i: number) => { setRoute(route.filter((_, j) => j !== i)); setKey(k => k + 1) }
  const add = () => { const r = [...route]; r.splice(r.length - 1, 0, ''); setRoute(r); setKey(k => k + 1) }
  const portName = (id: string) => PORTS.find(p => p.id === id)?.name ?? '—'

  const reqItems = pl ? pl.products.filter(p => (qty[p.id] ?? (cls(p) === 'rec' ? 0 : 1)) > 0) : []
  const q = (p: Product) => qty[p.id] ?? (cls(p) === 'rec' ? 0 : 1)
  const csv = () => {
    const head = [
      [L('Requisición de cartas y publicaciones', 'Chart and publication requisition')],
      [L('Buque', 'Vessel'), vessel?.name ?? '', 'IMO', vessel?.imo ?? ''],
      [L('Capitán', 'Master'), vessel?.master || person.name || '', L('Compañía', 'Company'), vessel?.company ?? ''],
      [L('Fecha', 'Date'), new Date().toISOString().slice(0, 10), L('Ruta', 'Route'), route.map(portName).join(' – ')],
      [],
      [L('Código', 'Code'), L('Título', 'Title'), L('Categoría', 'Category'), L('Clasificación', 'Classification'), L('Cantidad', 'Qty'), L('Fuente', 'Source'), L('Enlace', 'Link')],
    ]
    const rows = reqItems.map(p => [p.number, p.title, KIND[p.kind][lang === 'es' ? 0 : 1],
      { req: L('Requerida', 'Required'), rec: L('Recomendada', 'Recommended'), pending: L('Pendiente de verificar', 'Pending verification') }[cls(p)],
      String(q(p)), p.source, p.url])
    return toCsv([...head, ...rows, [], [L('Observaciones', 'Remarks'), obs]])
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob(['﻿' + csv()], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a'); a.href = url; a.download = `requisicion-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const copy = async () => { try { await navigator.clipboard.writeText(csv()); setMsg(L('Copiado', 'Copied')) } catch { setMsg('—') } }

  const tabs: { v: Tab; l: string }[] = [
    { v: 'route', l: L('Ruta', 'Route') }, { v: 'charts', l: L('Cartas', 'Charts') }, { v: 'pubs', l: L('Publicaciones', 'Publications') },
    { v: 'regs', l: L('Normativa', 'Regulations') }, { v: 'req', l: L('Requisición', 'Requisition') }, { v: 'saved', l: L('Rutas guardadas', 'Saved routes') },
  ]
  const counts = pl && { req: pl.products.filter(p => cls(p) === 'req').length, pending: pl.products.filter(p => cls(p) === 'pending').length, rec: pl.products.filter(p => cls(p) === 'rec').length }

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <span className="size-12 rounded-xl grid place-items-center bg-navy-900 text-gold-400"><Map size={24} /></span>
        <div className="flex-1">
          <h1 className="font-display text-3xl sm:text-4xl leading-none text-navy-900 dark:text-white">NAVIPUB</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{L('Cartas y publicaciones náuticas por ruta', 'Nautical charts and publications by route')}</p>
        </div>
        <Badge status="beta" />
      </div>
      <datalist id="np-ports">{PORTS.map(p => <option key={p.id} value={`${p.name} — ${p.locode}`} />)}</datalist>

      <nav className="flex gap-2 overflow-x-auto pb-1 print:hidden" aria-label="NAVIPUB">
        {tabs.map(t => (
          <button key={t.v} type="button" onClick={() => setTab(t.v)} aria-current={tab === t.v ? 'page' : undefined}
            className={'shrink-0 min-h-10 px-3.5 rounded-full text-sm font-semibold border ' + (tab === t.v
              ? 'bg-navy-900 text-gold-300 border-navy-900 dark:bg-gold-500 dark:text-navy-950 dark:border-gold-500'
              : 'border-slate-300 dark:border-navy-700 hover:bg-white dark:hover:bg-navy-800')}>{t.l}</button>
        ))}
      </nav>

      {tab === 'route' && (
        <>
          <Panel title={L('Planificación de ruta', 'Route planner')}>
            <ol className="grid gap-2" key={key}>
              {route.map((id, i) => (
                <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2">
                  <span className="size-8 mt-8 shrink-0 rounded-full grid place-items-center bg-navy-900 text-gold-300 text-sm font-bold tnum">{i + 1}</span>
                  <PortInput value={id} onChange={v => setAt(i, v)}
                    label={i === 0 ? L('Puerto de salida', 'Departure port') : i === route.length - 1 ? L('Puerto de destino', 'Destination port') : L('Puerto intermedio', 'Intermediate port')} />
                  {i > 0 && i < route.length - 1 && <div className="col-start-2 flex gap-1 -mt-1">
                    <button type="button" aria-label={L('Subir', 'Move up')} onClick={() => move(i, -1)} disabled={i === 1} className="size-11 grid place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-30"><ArrowUp size={18} /></button>
                    <button type="button" aria-label={L('Bajar', 'Move down')} onClick={() => move(i, 1)} disabled={i === route.length - 2} className="size-11 grid place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-30"><ArrowDown size={18} /></button>
                    <button type="button" aria-label={L('Quitar', 'Remove')} onClick={() => del(i)} className="size-11 grid place-items-center rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-600"><Trash2 size={18} /></button>
                  </div>}
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-2 mt-3">
              <Btn kind="ghost" onClick={add}><Plus size={18} />{L('Añadir puerto intermedio', 'Add intermediate port')}</Btn>
              <Btn kind="ghost" onClick={() => { if (!pl) return; setSaved([{ name: route.map(portName).join(' – '), ports: route, at: new Date().toISOString().slice(0, 16).replace('T', ' ') }, ...saved]); setMsg(L('Ruta guardada', 'Route saved')) }}>
                <Save size={18} />{L('Guardar ruta', 'Save route')}</Btn>
              <span role="status" className="self-center text-sm">{msg}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
              {L('Puertos con datos verificados: ', 'Ports with verified data: ')}{PORTS.map(p => p.name).join(', ')}.
            </p>
          </Panel>

          {pl ? (
            <Panel title={L('Resumen de la travesía', 'Passage summary')}>
              <div className="grid gap-2 sm:grid-cols-3">
                <Readout big label={L('Distancia total estimada', 'Estimated total distance')} value={fmt(pl.total, 0, lang)} unit="NM" />
                <Readout label={L('Productos identificados', 'Products identified')} value={pl.products.length}
                  sub={`${counts!.req} ${L('requeridos', 'required')} · ${counts!.pending} ${L('por verificar', 'to verify')} · ${counts!.rec} ${L('recomendados', 'recommended')}`} />
                <Readout label={L('Zonas atravesadas', 'Areas crossed')} value={pl.regions.length} />
              </div>
              <ul className="mt-3 divide-y divide-slate-200 dark:divide-navy-800">
                {pl.legs.map((l, i) => (
                  <li key={i} className="py-2">
                    <div className="flex justify-between gap-3 font-semibold"><span className="flex-1">{L('Tramo', 'Leg')} {i + 1}: {l.from.name} → {l.to.name}</span><span className="tnum whitespace-nowrap shrink-0">≈ {fmt(l.nm, 0, lang)} NM</span></div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">{l.regions.map(r => REGIONS.find(x => x.id === r)![lang]).join(' → ')}</div>
                  </li>
                ))}
              </ul>
              <div className="mt-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-900 dark:text-amber-200 p-3 text-sm flex gap-2">
                <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                <span>{L('Identificación PRELIMINAR. La distancia se estima con puntos de paso orientativos (Yucatán, estrecho de Florida, Finisterre, Ouessant, Dover). No es una derrota validada ni segura: la derrota real debe trazarse en cartas o ECDIS. Las ediciones se confirman en el catálogo NP131 vigente.',
                  'PRELIMINARY identification. Distance is estimated through indicative passage points (Yucatán, Florida Strait, Finisterre, Ushant, Dover). It is not a validated or safe track: the actual track must be laid off on charts or ECDIS. Editions must be confirmed in the current NP131 catalogue.')}</span>
              </div>
            </Panel>
          ) : <Panel><p className="text-slate-600 dark:text-slate-400">{L('Elige al menos un puerto de salida y uno de destino de la lista.', 'Choose at least a departure and a destination port from the list.')}</p></Panel>}
        </>
      )}

      {tab === 'charts' && pl && (
        <>
          <Group kinds={['paper', 'routeing']} pl={pl} />
          <Panel title={L('Cartas electrónicas ENC (AVCS)', 'Electronic charts ENC (AVCS)')}>
            <p className="text-sm text-slate-700 dark:text-slate-300">{L('Información no disponible. Los códigos de celdas ENC no se publican en abierto y no se van a estimar. Se obtendrán al importar el catálogo ADMIRALTY (AVCS) de la semana vigente.',
              'Information not available. ENC cell codes are not openly published and will not be estimated. They will come from importing the current week’s ADMIRALTY (AVCS) catalogue.')}</p>
          </Panel>
          {pl.gaps.length > 0 && (
            <Panel title={L('Sin número verificado todavía', 'No verified number yet')}>
              <ul className="grid gap-1 text-sm list-disc pl-5">{pl.gaps.map((g, i) => <li key={i}>{g[lang]} — <span className="text-amber-700 dark:text-amber-300">{L('Pendiente de verificar', 'Pending verification')}</span></li>)}</ul>
            </Panel>
          )}
          {pl.ports.some(p => p.country === 'México') && (
            <Panel title={L('Cartas mexicanas (SEMAR, serie SM)', 'Mexican charts (SEMAR, SM series)')}>
              <p className="text-sm text-slate-700 dark:text-slate-300">{L('Pendiente de verificar. No se asignan números SM sin el catálogo oficial de SEMAR.', 'Pending verification. No SM numbers are assigned without the official SEMAR catalogue.')}</p>
            </Panel>
          )}
        </>
      )}
      {tab === 'charts' && !pl && <Panel><p>{L('Define primero la ruta.', 'Define the route first.')}</p></Panel>}

      {tab === 'pubs' && (pl ? <Group kinds={['sd', 'all', 'alrs', 'tides', 'general']} pl={pl} /> : <Panel><p>{L('Define primero la ruta.', 'Define the route first.')}</p></Panel>)}

      {tab === 'regs' && pl && (
        <div className="grid gap-4">
          <Panel title={L('Base de la clasificación «Requerida»', 'Basis for the “Required” classification')}>
            <ul className="grid gap-1.5 text-sm list-disc pl-5">
              <li>{L('SOLAS capítulo V, regla 19.2.1.4: cartas y publicaciones náuticas para planificar y mostrar la derrota prevista.', 'SOLAS Chapter V, regulation 19.2.1.4: nautical charts and publications to plan and display the intended route.')}</li>
              <li>{L('SOLAS capítulo V, regla 27: deben estar adecuadas y actualizadas.', 'SOLAS Chapter V, regulation 27: they must be adequate and up to date.')}</li>
              <li>{L('Los requisitos del Estado de bandera y de la compañía pueden añadir o sustituir productos (p. ej., formatos digitales).', 'Flag State and company requirements may add or replace products (e.g. digital formats).')}</li>
            </ul>
          </Panel>
          {pl.us ? <Group kinds={['us']} pl={pl} /> : (
            <Panel title={L('Estados Unidos (CFR)', 'United States (CFR)')}>
              <p className="text-sm">{L('No aplica a esta ruta: ningún puerto es de EE. UU. Si añades uno (por ejemplo, Houston), aparecerán 33 CFR 164.33, 33 CFR 160 y las publicaciones de NOAA y la USCG.',
                'Not applicable to this route: no US port. If you add one (e.g. Houston), 33 CFR 164.33, 33 CFR 160 and the NOAA and USCG publications will appear.')}</p>
            </Panel>
          )}
        </div>
      )}
      {tab === 'regs' && !pl && <Panel><p>{L('Define primero la ruta.', 'Define the route first.')}</p></Panel>}

      {tab === 'req' && pl && (
        <Panel title={L('Requisición de cartas y publicaciones', 'Chart and publication requisition')}>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-sm mb-3">
            <dt className="text-slate-500">{L('Buque', 'Vessel')}</dt><dd>{vessel ? `${vessel.name}${vessel.imo ? ' · IMO ' + vessel.imo : ''}` : L('Registra el buque en Perfil', 'Register the vessel in Profile')}</dd>
            <dt className="text-slate-500">{L('Capitán', 'Master')}</dt><dd>{vessel?.master || person.name || '—'}</dd>
            <dt className="text-slate-500">{L('Compañía', 'Company')}</dt><dd>{vessel?.company || '—'}</dd>
            <dt className="text-slate-500">{L('Ruta', 'Route')}</dt><dd>{route.map(portName).join(' – ')}</dd>
          </dl>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b border-slate-200 dark:border-navy-800">
                <th className="py-2 pr-2">{L('Código', 'Code')}</th><th className="py-2 pr-2">{L('Título', 'Title')}</th><th className="py-2 pr-2">{L('Clase', 'Class')}</th><th className="py-2 text-right">{L('Cant.', 'Qty')}</th>
              </tr></thead>
              <tbody>
                {pl.products.map(p => (
                  <tr key={p.id} className={'border-b border-slate-100 dark:border-navy-800 ' + (q(p) === 0 ? 'opacity-50' : '')}>
                    <td className="py-1.5 pr-2 font-semibold whitespace-nowrap tnum">{p.number}</td>
                    <td className="py-1.5 pr-2">{p.title}</td>
                    <td className="py-1.5 pr-2"><ClsBadge c={cls(p)} /></td>
                    <td className="py-1.5 text-right">
                      <input type="number" min={0} max={99} inputMode="numeric" value={q(p)} aria-label={`${L('Cantidad', 'Quantity')} ${p.number}`}
                        onChange={e => setQty({ ...qty, [p.id]: Math.max(0, Math.min(99, Math.round(+e.target.value || 0))) })}
                        className="w-16 h-10 rounded-lg border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 px-2 text-right tnum" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-2">{L('Las recomendadas empiezan en 0: súbelas si las quieres pedir.', 'Recommended items start at 0: raise them to order.')} {reqItems.length} {L('productos en la requisición.', 'items in the requisition.')}</p>
          <label className="block mt-3">
            <span className="block text-sm font-medium mb-1">{L('Observaciones', 'Remarks')}</span>
            <textarea rows={2} value={obs} onChange={e => setObs(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 p-3 text-base" />
          </label>
          <div className="flex flex-wrap gap-2 mt-3 print:hidden">
            {!SINGLE && <Btn onClick={download}><Download size={18} />CSV</Btn>}
            <Btn kind={SINGLE ? 'primary' : 'ghost'} onClick={copy}><Copy size={18} />{L('Copiar (para Excel o correo)', 'Copy (for Excel or email)')}</Btn>
            {!SINGLE && <Btn kind="ghost" onClick={() => print()}><Printer size={18} />{L('Imprimir / PDF', 'Print / PDF')}</Btn>}
            <span role="status" className="self-center text-sm">{msg}</span>
          </div>
        </Panel>
      )}
      {tab === 'req' && !pl && <Panel><p>{L('Define primero la ruta.', 'Define the route first.')}</p></Panel>}

      {tab === 'saved' && (
        <Panel title={L('Rutas guardadas', 'Saved routes')}>
          {saved.length === 0 ? <p className="text-slate-500">{L('Aún no hay rutas guardadas.', 'No saved routes yet.')}</p> : (
            <ul className="divide-y divide-slate-200 dark:divide-navy-800">
              {saved.map((s, i) => (
                <li key={i} className="flex items-center gap-2 py-2">
                  <button type="button" className="flex-1 text-left min-h-11" onClick={() => { setRoute(s.ports); setKey(k => k + 1); setTab('route') }}>
                    <div className="font-semibold">{s.name}</div><div className="text-xs text-slate-500 tnum">{s.at}</div>
                  </button>
                  <button type="button" aria-label={L('Eliminar', 'Delete')} onClick={() => setSaved(saved.filter((_, j) => j !== i))} className="size-11 grid place-items-center rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950"><Trash2 size={18} /></button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
    </div>
  )
}
