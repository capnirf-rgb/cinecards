import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { translate, type Lang } from './i18n'

export const PREFIX = 'cpm.'
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch { return fallback }
}
export function usePersist<T>(key: string, fallback: T) {
  const [v, setV] = useState<T>(() => load(key, fallback))
  useEffect(() => { try { localStorage.setItem(PREFIX + key, JSON.stringify(v)) } catch { /* sin almacenamiento */ } }, [key, v])
  return [v, setV] as const
}

export const VESSEL_FIELDS = [
  'name', 'imo', 'mmsi', 'callSign', 'flag', 'portOfRegistry', 'type', 'dpClass', 'classSociety',
  'gt', 'nt', 'dwt', 'loa', 'beam', 'draft', 'serviceSpeed', 'maxSpeed', 'fuelCapacity', 'fwCapacity', 'company', 'master',
] as const
export type VesselField = (typeof VESSEL_FIELDS)[number]
export type Vessel = { id: string } & Partial<Record<VesselField, string>>
export interface Person { name?: string; rank?: string; nationality?: string; email?: string }
export type Theme = 'light' | 'dark' | 'system'

interface Ctx {
  lang: Lang; setLang: (l: Lang) => void
  theme: Theme; setTheme: (t: Theme) => void
  shipOffset: number; setShipOffset: (n: number) => void
  vessels: Vessel[]; setVessels: (v: Vessel[]) => void
  activeId: string | null; setActiveId: (id: string | null) => void
  person: Person; setPerson: (p: Person) => void
  favs: string[]; toggleFav: (id: string) => void
  recent: string[]; pushRecent: (id: string) => void
  t: (k: string) => string
}
const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)

export function AppProvider({ children }: { children: ReactNode }) {
  const browserLang: Lang = typeof navigator !== 'undefined' && navigator.language?.startsWith('en') ? 'en' : 'es'
  const [lang, setLang] = usePersist<Lang>('lang', browserLang)
  const [theme, setTheme] = usePersist<Theme>('theme', 'system')
  const [shipOffset, setShipOffset] = usePersist<number>('shipOffset', 0)
  const [vessels, setVessels] = usePersist<Vessel[]>('vessels', [])
  const [activeId, setActiveId] = usePersist<string | null>('activeVessel', null)
  const [person, setPerson] = usePersist<Person>('person', {})
  const [favs, setFavs] = usePersist<string[]>('favs', [])
  const [recent, setRecent] = usePersist<string[]>('recent', [])

  useEffect(() => {
    const root = document.documentElement
    const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
    root.classList.toggle('dark', dark)
    root.lang = lang
  }, [theme, lang])

  const value: Ctx = {
    lang, setLang, theme, setTheme, shipOffset, setShipOffset, vessels, setVessels, activeId, setActiveId,
    person, setPerson, favs, recent,
    toggleFav: id => setFavs(f => (f.includes(id) ? f.filter(x => x !== id) : [...f, id])),
    pushRecent: id => setRecent(r => [id, ...r.filter(x => x !== id)].slice(0, 4)),
    t: k => translate(lang, k),
  }
  return <C.Provider value={value}>{children}</C.Provider>
}

/** Valida el dígito de control IMO (7 dígitos). */
export function validIMO(s: string) {
  const d = s.replace(/^IMO\s*/i, '').trim()
  if (!/^\d{7}$/.test(d)) return false
  const sum = [...d.slice(0, 6)].reduce((a, c, i) => a + Number(c) * (7 - i), 0)
  return sum % 10 === Number(d[6])
}
