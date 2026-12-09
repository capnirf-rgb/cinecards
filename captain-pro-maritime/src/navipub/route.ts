import { EDGES, PORTS, PRODUCTS, GAPS, type Port, type Product, type RegionId } from './data'
import { greatCircle } from '../lib/nav'

/** Camino más corto (en número de zonas) entre dos zonas, con los puntos de paso. */
export function regionPath(a: RegionId, b: RegionId): { regions: RegionId[]; via: [number, number][] } | null {
  if (a === b) return { regions: [a], via: [] }
  const prev = new Map<RegionId, { from: RegionId; via: [number, number][] }>()
  const q: RegionId[] = [a]
  const seen = new Set([a])
  while (q.length) {
    const cur = q.shift()!
    for (const e of EDGES) {
      const nxt = e.a === cur ? e.b : e.b === cur ? e.a : null
      if (!nxt || seen.has(nxt)) continue
      seen.add(nxt)
      prev.set(nxt, { from: cur, via: e.a === cur ? e.via : [...e.via].reverse() })
      if (nxt === b) {
        const regions: RegionId[] = [b]
        let via: [number, number][] = []
        let x: RegionId = b
        while (x !== a) { const p = prev.get(x)!; via = [...p.via, ...via]; x = p.from; regions.unshift(x) }
        return { regions, via }
      }
      q.push(nxt)
    }
  }
  return null
}

export interface Leg { from: Port; to: Port; regions: RegionId[]; nm: number }
export interface Plan { legs: Leg[]; regions: RegionId[]; ports: Port[]; total: number; products: Product[]; gaps: typeof GAPS; us: boolean }

export function plan(portIds: string[]): Plan | null {
  const ports = portIds.map(id => PORTS.find(p => p.id === id)).filter(Boolean) as Port[]
  if (ports.length < 2 || ports.length !== portIds.length) return null
  const legs: Leg[] = []
  for (let i = 0; i < ports.length - 1; i++) {
    const a = ports[i], b = ports[i + 1]
    const p = regionPath(a.region, b.region)
    if (!p) return null
    const pts: [number, number][] = [[a.lat, a.lon], ...p.via, [b.lat, b.lon]]
    let nm = 0
    for (let k = 0; k < pts.length - 1; k++) nm += greatCircle(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]).dist
    legs.push({ from: a, to: b, regions: p.regions, nm })
  }
  const regions = [...new Set(legs.flatMap(l => l.regions))]
  const ids = new Set(ports.map(p => p.id))
  const us = ports.some(p => p.us)
  const products = PRODUCTS.filter(x =>
    x.always || (x.usOnly && us) || x.regions?.some(r => regions.includes(r)) || x.ports?.some(p => ids.has(p)))
  const gaps = GAPS.filter(g => g.regions?.some(r => regions.includes(r)) || g.ports?.some(p => ids.has(p)))
  return { legs, regions, ports, total: legs.reduce((s, l) => s + l.nm, 0), products, gaps, us }
}

/** Texto CSV (separador ;, compatible con Excel en español). */
export function toCsv(rows: string[][]): string {
  return rows.map(r => r.map(c => /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(';')).join('\r\n')
}
