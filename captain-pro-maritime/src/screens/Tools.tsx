import { Star, Gauge, Clock, Fuel, BatteryMedium, Ruler, LocateFixed, Navigation } from 'lucide-react'
import { useApp } from '../store'
import { CALCS, type CalcId } from '../modules'

export const CALC_ICON: Record<CalcId, typeof Gauge> = { sdt: Gauge, eta: Clock, fuel: Fuel, end: BatteryMedium, units: Ruler, coords: LocateFixed, nav: Navigation }

export function ToolList({ ids, go }: { ids: CalcId[]; go: (h: string) => void }) {
  const { t, favs, toggleFav } = useApp()
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {ids.map(c => {
        const Icon = CALC_ICON[c], fav = favs.includes(c)
        return (
          <div key={c} className="flex items-center rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800">
            <button type="button" onClick={() => go('calc-' + c)} className="flex-1 flex items-center gap-3 p-3 text-left min-h-14">
              <span className="size-10 rounded-lg grid place-items-center bg-navy-900 text-gold-400 dark:bg-navy-800"><Icon size={20} /></span>
              <span className="font-semibold">{t('calc.' + c)}</span>
            </button>
            <button type="button" onClick={() => toggleFav(c)} aria-pressed={fav} aria-label={t(fav ? 'fav.remove' : 'fav.add')}
              className="size-12 grid place-items-center mr-1 rounded-full hover:bg-slate-100 dark:hover:bg-navy-800">
              <Star size={20} className={fav ? 'fill-gold-500 text-gold-500' : 'text-slate-400'} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default function Tools({ go }: { go: (h: string) => void }) {
  const { t } = useApp()
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl text-navy-900 dark:text-white leading-none">{t('tools.title')}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t('tools.sub')}</p>
      </div>
      <ToolList ids={[...CALCS]} go={go} />
    </div>
  )
}

export function Favorites({ go }: { go: (h: string) => void }) {
  const { t, favs } = useApp()
  const ids = CALCS.filter(c => favs.includes(c))
  return (
    <div className="grid gap-4">
      <h1 className="font-display text-3xl sm:text-4xl text-navy-900 dark:text-white leading-none">{t('fav.title')}</h1>
      {ids.length ? <ToolList ids={ids} go={go} /> : (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 p-6 text-slate-600 dark:text-slate-400 flex gap-3 items-center">
          <Star className="text-gold-500 shrink-0" />{t('fav.empty')}
        </div>
      )}
    </div>
  )
}
