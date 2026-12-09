import { useEffect, useState } from 'react'
import { Home as HomeIc, Wrench, Star, WifiOff, User } from 'lucide-react'
import { useApp } from './store'
import { CALCS, MODULES, type CalcId } from './modules'
import { Logo } from './components/ui'
import { fmtOffset, offsetLabel } from './lib/time'
import Home from './screens/Home'
import Tools, { Favorites } from './screens/Tools'
import Offline from './screens/Offline'
import Profile from './screens/Profile'
import Placeholder from './screens/Placeholder'
import MarineCalc from './calc/MarineCalc'
import Navipub from './navipub/Navipub'

const TABS = [
  { id: 'home', icon: HomeIc }, { id: 'tools', icon: Wrench }, { id: 'favorites', icon: Star },
  { id: 'offline', icon: WifiOff }, { id: 'profile', icon: User },
] as const

function useHash() {
  const read = () => location.hash.slice(1) || 'home'
  const [h, setH] = useState(read)
  useEffect(() => { const f = () => setH(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const go = (x: string) => { if (location.hash.slice(1) !== x) location.hash = x; else setH(x); scrollTo({ top: 0 }) }
  return [h, go] as const
}

function Clock() {
  const { t, shipOffset } = useApp()
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(i) }, [])
  return (
    <div className="text-right tnum leading-tight">
      <div className="font-display text-xl text-white">{fmtOffset(now, 0).slice(11)} <span className="text-gold-400 text-sm">UTC</span></div>
      <div className="text-[13px] text-slate-300" title={t('shipTime')}>{fmtOffset(now, shipOffset).slice(11)} {offsetLabel(shipOffset).replace('UTC', '')}</div>
    </div>
  )
}

export default function App({ swActive, needRefresh, refresh }: { swActive: boolean; needRefresh: boolean; refresh: () => void }) {
  const { t, pushRecent } = useApp()
  const [route, go] = useHash()
  const calc = route.startsWith('calc-') ? (route.slice(5) as CalcId) : null
  const mod = route.startsWith('mod-') ? route.slice(4) : null
  useEffect(() => { if (calc && CALCS.includes(calc)) pushRecent(calc) }, [calc]) // eslint-disable-line
  const tab = calc ? 'tools' : mod ? 'home' : route

  let view: JSX.Element
  if (calc && CALCS.includes(calc)) view = <MarineCalc tab={calc} go={go} />
  else if (mod === 'navipub') view = <Navipub />
  else if (mod && MODULES.some(m => m.id === mod)) view = <Placeholder id={mod} go={go} />
  else if (route === 'tools') view = <Tools go={go} />
  else if (route === 'favorites') view = <Favorites go={go} />
  else if (route === 'offline') view = <Offline swActive={swActive} />
  else if (route === 'profile') view = <Profile />
  else view = <Home go={go} />

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-20 bg-navy-900 border-b border-gold-700/50" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-3">
          <button type="button" onClick={() => go('home')} className="flex items-center gap-3 flex-1 text-left" aria-label={t('nav.home')}>
            <Logo />
            <span>
              <span className="block font-display text-lg sm:text-xl leading-none text-white tracking-wide">CAPTAIN PRO <span className="text-gold-400">MARITIME</span></span>
              <span className="block text-[13px] text-gold-300/80 leading-tight mt-0.5">{t('slogan')}</span>
            </span>
          </button>
          <Clock />
        </div>
      </header>
      {needRefresh && (
        <div className="bg-gold-500 text-navy-950 text-sm font-semibold">
          <div className="max-w-5xl mx-auto px-4 py-2 flex items-center justify-between gap-3">
            {t('off.update')}<button type="button" onClick={refresh} className="underline min-h-10">{t('off.reload')}</button>
          </div>
        </div>
      )}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-5 pb-28">{view}</main>
      <nav aria-label="Menu" className="fixed bottom-0 inset-x-0 z-20 bg-white/95 dark:bg-navy-900/95 backdrop-blur border-t border-slate-200 dark:border-navy-800"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="max-w-5xl mx-auto grid grid-cols-5">
          {TABS.map(({ id, icon: Icon }) => {
            const on = tab === id
            return (
              <button key={id} type="button" onClick={() => go(id)} aria-current={on ? 'page' : undefined}
                className={'flex flex-col items-center justify-center gap-0.5 h-16 text-[12px] sm:text-[13px] font-medium tracking-tighter transition ' +
                  (on ? 'text-navy-900 dark:text-gold-400' : 'text-slate-500 dark:text-slate-400')}>
                <span className={'px-4 py-1 rounded-full ' + (on ? 'bg-gold-300/50 dark:bg-gold-500/15' : '')}><Icon size={22} /></span>
                <span className="truncate max-w-full">{t('nav.' + id)}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
