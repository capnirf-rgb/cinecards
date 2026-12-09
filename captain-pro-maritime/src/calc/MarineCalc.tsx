import { useEffect, useRef } from 'react'
import { Star } from 'lucide-react'
import { useApp } from '../store'
import { CALCS, type CalcId } from '../modules'
import Sdt from './Sdt'
import Eta from './Eta'
import { Fuel, Endurance } from './Fuel'
import Units from './Units'
import Coords from './Coords'
import Nav from './Nav'

const VIEW: Record<CalcId, () => JSX.Element> = { sdt: Sdt, eta: Eta, fuel: Fuel, end: Endurance, units: Units, coords: Coords, nav: Nav }

export default function MarineCalc({ tab, go }: { tab: CalcId; go: (h: string) => void }) {
  const { t, favs, toggleFav } = useApp()
  const View = VIEW[tab]
  const fav = favs.includes(tab)
  const bar = useRef<HTMLElement>(null)
  useEffect(() => { bar.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [tab])
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl sm:text-4xl text-navy-900 dark:text-white leading-none">MARINE CALC</h1>
        <button type="button" onClick={() => toggleFav(tab)} aria-pressed={fav} aria-label={t(fav ? 'fav.remove' : 'fav.add')}
          title={t(fav ? 'fav.remove' : 'fav.add')}
          className="size-11 grid place-items-center rounded-full hover:bg-slate-200 dark:hover:bg-navy-800">
          <Star className={fav ? 'fill-gold-500 text-gold-500' : 'text-slate-400'} size={22} />
        </button>
      </div>
      <nav ref={bar} aria-label="MARINE CALC" className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x">
        {CALCS.map(c => (
          <button key={c} type="button" onClick={() => go('calc-' + c)} aria-current={c === tab ? 'page' : undefined}
            className={'snap-start shrink-0 min-h-10 px-3.5 rounded-full text-sm font-semibold border transition ' +
              (c === tab ? 'bg-navy-900 text-gold-300 border-navy-900 dark:bg-gold-500 dark:text-navy-950 dark:border-gold-500'
                : 'border-slate-300 dark:border-navy-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-navy-800')}>
            {t('calc.' + c)}
          </button>
        ))}
      </nav>
      <View />
    </div>
  )
}
