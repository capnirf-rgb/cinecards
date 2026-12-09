import { type ReactNode, useId } from 'react'
import { useApp } from '../store'

export function Panel({ title, children, right }: { title?: ReactNode; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 p-4 sm:p-5 shadow-sm">
      {title && (
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-xl tracking-wide text-navy-900 dark:text-gold-300">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

const inputCls =
  'w-full h-11 rounded-lg border bg-white dark:bg-navy-950 px-3 tnum text-base outline-none transition ' +
  'border-slate-300 dark:border-navy-700 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30'

export function Field({ label, value, onChange, error, hint, suffix, inputMode = 'decimal', placeholder, type = 'text', list, id }: {
  label: string; value: string; onChange: (v: string) => void; error?: string | null; hint?: string; suffix?: string
  inputMode?: 'decimal' | 'text' | 'numeric' | 'email'; placeholder?: string; type?: string; list?: string; id?: string
}) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <label htmlFor={fid} className="block">
      <span className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</span>
      <span className="relative block">
        <input id={fid} type={type} inputMode={inputMode} value={value} placeholder={placeholder} list={list}
          onChange={e => onChange(e.target.value)} aria-invalid={!!error}
          className={inputCls + (suffix ? ' pr-14' : '') + (error ? ' !border-red-500' : '')} />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 dark:text-slate-400 pointer-events-none">{suffix}</span>}
      </span>
      {error ? <span className="block text-sm text-red-600 dark:text-red-400 mt-1">{error}</span>
        : hint ? <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">{hint}</span> : null}
    </label>
  )
}

export function Select({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: { v: string; l: string }[]
}) {
  const id = useId()
  return (
    <label htmlFor={id} className="block">
      <span className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</span>
      <select id={id} value={value} onChange={e => onChange(e.target.value)} className={inputCls + ' pr-8'}>
        {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </label>
  )
}

export function Segmented<T extends string>({ value, onChange, options, label }: {
  value: T; onChange: (v: T) => void; options: { v: T; l: string }[]; label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-navy-800">
      {options.map(o => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={'flex-1 min-h-10 px-3 rounded-lg text-sm font-semibold transition ' +
            (value === o.v ? 'bg-navy-900 text-gold-300 dark:bg-gold-500 dark:text-navy-950 shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-navy-800')}>
          {o.l}
        </button>
      ))}
    </div>
  )
}

/** Lectura grande tipo repetidor de puente. */
export function Readout({ label, value, unit, sub, big }: { label: string; value: ReactNode; unit?: string; sub?: ReactNode; big?: boolean }) {
  return (
    <div className="rounded-xl bg-navy-900 dark:bg-navy-950 text-white px-4 py-3 border border-navy-800 dark:border-gold-700/40">
      <div className="text-xs uppercase tracking-wider text-gold-300/90">{label}</div>
      <div className={'font-display tnum leading-tight text-white whitespace-nowrap overflow-hidden text-ellipsis ' + (big ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl')}>
        {value}{unit && <span className="text-gold-400 text-lg sm:text-xl ml-1.5">{unit}</span>}
      </div>
      {sub && <div className="text-sm text-slate-300 tnum">{sub}</div>}
    </div>
  )
}

export function Empty({ text }: { text?: string }) {
  const { t } = useApp()
  return <div className="rounded-xl border border-dashed border-slate-300 dark:border-navy-700 p-4 text-sm text-slate-500 dark:text-slate-400">{text ?? t('fillIn')}</div>
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">{children}</p>
}

export function Badge({ status }: { status: 'ready' | 'beta' | 'dev' }) {
  const { t } = useApp()
  const cls = status === 'ready' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
    : status === 'beta' ? 'bg-gold-300/40 text-gold-700 dark:bg-gold-500/20 dark:text-gold-300'
    : 'bg-slate-200 text-slate-600 dark:bg-navy-800 dark:text-slate-300'
  return <span className={'inline-block text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ' + cls}>{t('status.' + status)}</span>
}

export function Btn({ children, onClick, kind = 'primary', type = 'button' }: { children: ReactNode; onClick?: () => void; kind?: 'primary' | 'ghost' | 'danger'; type?: 'button' | 'submit' }) {
  const cls = kind === 'primary' ? 'bg-navy-900 text-gold-300 hover:bg-navy-800 dark:bg-gold-500 dark:text-navy-950 dark:hover:bg-gold-400'
    : kind === 'danger' ? 'bg-red-600 text-white hover:bg-red-700'
    : 'border border-slate-300 dark:border-navy-700 hover:bg-slate-100 dark:hover:bg-navy-800'
  return <button type={type} onClick={onClick} className={'min-h-11 px-4 rounded-lg font-semibold text-sm inline-flex items-center justify-center gap-2 transition ' + cls}>{children}</button>
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="96" fill="#0b1f3a" />
      <circle cx="256" cy="256" r="150" fill="none" stroke="#c9a227" strokeWidth="14" />
      <path d="M256 76 286 226 436 256 286 286 256 436 226 286 76 256 226 226Z" fill="#c9a227" />
      <path d="M256 76 286 226 256 256ZM436 256 286 286 256 256ZM256 436 226 286 256 256ZM76 256 226 226 256 256Z" fill="#e8cf72" />
      <circle cx="256" cy="256" r="16" fill="#0b1f3a" />
    </svg>
  )
}
