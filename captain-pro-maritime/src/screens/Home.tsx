import { ChevronRight, Ship } from 'lucide-react'
import { useApp } from '../store'
import { MODULES } from '../modules'
import { Badge } from '../components/ui'

export default function Home({ go }: { go: (h: string) => void }) {
  const { t, vessels, activeId, recent } = useApp()
  const v = vessels.find(x => x.id === activeId) ?? vessels[0]
  return (
    <div className="grid gap-5">
      <button type="button" onClick={() => go('profile')}
        className="text-left rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-navy-900 to-navy-800 text-white border border-gold-700/40 flex items-center gap-4">
        <span className="size-12 shrink-0 rounded-full grid place-items-center bg-gold-500 text-navy-950"><Ship size={24} /></span>
        <span className="flex-1">
          <span className="block text-xs uppercase tracking-wider text-gold-300">{t('activeVessel')}</span>
          {v ? (
            <>
              <span className="block font-display text-2xl sm:text-3xl leading-tight">{v.name}</span>
              <span className="block text-sm text-slate-300 tnum">{[v.imo && 'IMO ' + v.imo, v.callSign, v.flag, v.dpClass].filter(Boolean).join(' · ')}</span>
            </>
          ) : <span className="block font-display text-2xl">{t('addVessel')}</span>}
        </span>
        <ChevronRight className="text-gold-300" />
      </button>

      {recent.length > 0 && (
        <div>
          <h2 className="font-display text-xl text-navy-900 dark:text-gold-300 mb-2">{t('recent')}</h2>
          <div className="flex flex-wrap gap-2">
            {recent.map(r => (
              <button key={r} type="button" onClick={() => go('calc-' + r)}
                className="min-h-10 px-3.5 rounded-full text-sm font-semibold bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 hover:border-gold-500">
                {t('calc.' + r)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="font-display text-xl text-navy-900 dark:text-gold-300 mb-2">{t('modules')}</h2>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map(m => {
            const Icon = m.icon
            return (
              <button key={m.id} type="button" onClick={() => go(m.id === 'calc' ? 'calc-sdt' : 'mod-' + m.id)}
                className={'group text-left rounded-2xl p-4 bg-white dark:bg-navy-900 border transition flex gap-3 items-start ' +
                  (m.status === 'ready' ? 'border-gold-500/70 shadow-sm hover:shadow-md' : 'border-slate-200 dark:border-navy-800 hover:border-slate-400 dark:hover:border-navy-700')}>
                <span className={'size-12 shrink-0 rounded-xl grid place-items-center ' +
                  (m.status === 'ready' ? 'bg-navy-900 text-gold-400 dark:bg-gold-500 dark:text-navy-950' : 'bg-slate-100 text-navy-800 dark:bg-navy-800 dark:text-slate-300')}>
                  <Icon size={24} />
                </span>
                <span className="flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl leading-tight text-navy-900 dark:text-white">{m.name}</span>
                    <Badge status={m.status} />
                  </span>
                  <span className="block text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t('mod.' + m.id)}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
