// Coordenadas: DD, DDM (grados y minutos decimales) y DMS.
export type Axis = 'lat' | 'lon'

/**
 * Lee una coordenada escrita de casi cualquier forma:
 *  "19.2" · "-96.13" · "19 12.5 N" · "19°12'30\"N" · "N 19 12 30" · "096°08.0'W"
 * Devuelve grados decimales con signo, o una clave de error.
 */
export function parseCoord(input: string, axis: Axis): { ok: true; value: number } | { ok: false; error: string } {
  let s = input.trim().toUpperCase().replace(/,/g, '.')
  if (!s) return { ok: false, error: 'err.empty' }
  const hemis = s.match(/[NSEWO]/g) || []
  if (hemis.length > 1) return { ok: false, error: 'err.coordFormat' }
  const h = hemis[0]
  if (h) {
    if (axis === 'lat' && !'NS'.includes(h)) return { ok: false, error: 'err.hemiLat' }
    if (axis === 'lon' && !'EWO'.includes(h)) return { ok: false, error: 'err.hemiLon' }
  }
  s = s.replace(/[NSEWO]/g, ' ').replace(/[°º'’′"”″:]/g, ' ').trim()
  const neg = s.startsWith('-')
  s = s.replace(/^[-+]/, '').trim()
  const parts = s.split(/\s+/).filter(Boolean)
  if (parts.length < 1 || parts.length > 3 || parts.some(p => !/^(\d+\.?\d*|\.\d+)$/.test(p))) return { ok: false, error: 'err.coordFormat' }
  const [d, m = 0, sec = 0] = parts.map(Number)
  if (parts.length > 1 && !Number.isInteger(d)) return { ok: false, error: 'err.coordFormat' }
  if (parts.length > 2 && !Number.isInteger(m)) return { ok: false, error: 'err.coordFormat' }
  if (m >= 60 || sec >= 60) return { ok: false, error: 'err.minSec' }
  let v = d + m / 60 + sec / 3600
  if (neg && h) return { ok: false, error: 'err.coordFormat' }
  if (neg || h === 'S' || h === 'W' || h === 'O') v = -v
  const max = axis === 'lat' ? 90 : 180
  if (Math.abs(v) > max) return { ok: false, error: axis === 'lat' ? 'err.latRange' : 'err.lonRange' }
  return { ok: true, value: v }
}

const hemi = (v: number, axis: Axis) => (axis === 'lat' ? (v < 0 ? 'S' : 'N') : v < 0 ? 'W' : 'E')
const pad = (n: number, w: number) => String(n).padStart(w, '0')

export function toDD(v: number, axis: Axis) {
  return `${Math.abs(v).toFixed(6)}° ${hemi(v, axis)}`
}
export function toDDM(v: number, axis: Axis) {
  const w = axis === 'lat' ? 2 : 3
  let tenthou = Math.round(Math.abs(v) * 60 * 10000) // décimas de milésima de minuto
  const d = Math.floor(tenthou / 600000)
  tenthou -= d * 600000
  return `${pad(d, w)}° ${pad(Math.floor(tenthou / 10000), 2)}.${pad(tenthou % 10000, 4)}' ${hemi(v, axis)}`
}
export function toDMS(v: number, axis: Axis) {
  const w = axis === 'lat' ? 2 : 3
  let hund = Math.round(Math.abs(v) * 3600 * 100) // centésimas de segundo
  const d = Math.floor(hund / 360000); hund -= d * 360000
  const m = Math.floor(hund / 6000); hund -= m * 6000
  return `${pad(d, w)}° ${pad(m, 2)}' ${pad(Math.floor(hund / 100), 2)}.${pad(hund % 100, 2)}" ${hemi(v, axis)}`
}
