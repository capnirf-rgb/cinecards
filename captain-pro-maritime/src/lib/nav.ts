// Derrotas sobre la esfera. Radio medio terrestre 6371.0088 km (IUGG) = 3440.065 NM.
// Limitación: modelo esférico; el elipsoide WGS-84 puede diferir hasta ~0.5 %.
export const R_NM = 6371.0088 / 1.852
const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI
const norm360 = (d: number) => ((d % 360) + 360) % 360

/** Ortodrómica: distancia (NM), rumbo inicial y final (°V). */
export function greatCircle(lat1: number, lon1: number, lat2: number, lon2: number) {
  const φ1 = rad(lat1), φ2 = rad(lat2), Δλ = rad(lon2 - lon1)
  const a = Math.sin((φ2 - φ1) / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2
  const dist = 2 * R_NM * Math.asin(Math.min(1, Math.sqrt(a)))
  const brg = (p1: number, p2: number, dl: number) =>
    norm360(deg(Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl))))
  const initial = brg(φ1, φ2, Δλ)
  const final = norm360(brg(φ2, φ1, -Δλ) + 180)
  return { dist, initial, final }
}

/** Loxodrómica: distancia (NM) y rumbo constante (°V). */
export function rhumbLine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const φ1 = rad(lat1), φ2 = rad(lat2), Δφ = φ2 - φ1
  let Δλ = rad(lon2 - lon1)
  if (Math.abs(Δλ) > Math.PI) Δλ = Δλ > 0 ? -(2 * Math.PI - Δλ) : 2 * Math.PI + Δλ
  const Δψ = Math.log(Math.tan(Math.PI / 4 + φ2 / 2) / Math.tan(Math.PI / 4 + φ1 / 2))
  const q = Math.abs(Δψ) > 1e-12 ? Δφ / Δψ : Math.cos(φ1)
  const dist = Math.sqrt(Δφ * Δφ + q * q * Δλ * Δλ) * R_NM
  const course = norm360(deg(Math.atan2(Δλ, Δψ)))
  return { dist, course }
}
