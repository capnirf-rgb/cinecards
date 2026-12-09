import { Construction } from 'lucide-react'
import { useApp } from '../store'
import { MODULES } from '../modules'
import { Badge, Btn, Panel } from '../components/ui'

export default function Placeholder({ id, go }: { id: string; go: (h: string) => void }) {
  const { t } = useApp()
  const m = MODULES.find(x => x.id === id)!
  const Icon = m.icon
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <span className="size-12 rounded-xl grid place-items-center bg-navy-900 text-gold-400"><Icon size={24} /></span>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl leading-none text-navy-900 dark:text-white">{m.name}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t('mod.' + id)}</p>
        </div>
      </div>
      <Panel title={<span className="inline-flex items-center gap-2"><Construction size={20} />{t('ph.title')}</span>} right={<Badge status={m.status} />}>
        <p className="text-slate-700 dark:text-slate-300">{t('ph.body')}</p>
        {id === 'navipub' && <p className="text-slate-700 dark:text-slate-300 mt-3">{t('ph.navipub')}</p>}
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">{t('ph.phase')}: {m.phase}</p>
        <div className="mt-4"><Btn onClick={() => go('calc-sdt')}>MARINE CALC</Btn></div>
      </Panel>
    </div>
  )
}
