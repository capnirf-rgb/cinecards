import { Map, Calculator, CloudSun, Crosshair, BookOpen, IdCard, ClipboardCheck, BedDouble, Bot, type LucideIcon } from 'lucide-react'

export type Status = 'ready' | 'beta' | 'dev'
export interface Mod { id: string; name: string; icon: LucideIcon; status: Status; phase: number; offline: 'full' | 'partial' | 'pending' }
// Orden de la ventana principal según el Plan Maestro; "phase" según el orden de desarrollo propuesto.
export const MODULES: Mod[] = [
  { id: 'navipub', name: 'NAVIPUB', icon: Map, status: 'beta', phase: 2, offline: 'partial' },
  { id: 'calc', name: 'MARINE CALC', icon: Calculator, status: 'ready', phase: 1, offline: 'full' },
  { id: 'met', name: 'OCEAN MET', icon: CloudSun, status: 'dev', phase: 8, offline: 'pending' },
  { id: 'dp', name: 'DP ASSIST', icon: Crosshair, status: 'dev', phase: 7, offline: 'pending' },
  { id: 'log', name: 'LOGBOOK', icon: BookOpen, status: 'dev', phase: 4, offline: 'pending' },
  { id: 'id', name: 'MARINE ID', icon: IdCard, status: 'dev', phase: 3, offline: 'pending' },
  { id: 'psc', name: 'PSC READY', icon: ClipboardCheck, status: 'dev', phase: 5, offline: 'pending' },
  { id: 'rest', name: 'CREW REST', icon: BedDouble, status: 'dev', phase: 6, offline: 'pending' },
  { id: 'ai', name: 'CAPTAIN AI', icon: Bot, status: 'dev', phase: 9, offline: 'pending' },
]

export const CALCS = ['sdt', 'eta', 'fuel', 'end', 'units', 'coords', 'nav'] as const
export type CalcId = (typeof CALCS)[number]
