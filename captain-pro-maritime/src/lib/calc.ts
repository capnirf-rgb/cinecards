// MARINE CALC — fórmulas básicas. Unidades: nudos, millas náuticas, horas, toneladas.
export type R<T> = { ok: true; value: T } | { ok: false; error: string }
const ok = <T,>(value: T): R<T> => ({ ok: true, value })
const err = (error: string): R<never> => ({ ok: false, error })

/** Velocidad (kn) = distancia (NM) / tiempo (h) */
export function speed(distNm: number, hours: number): R<number> {
  if (distNm < 0) return err('err.negative')
  if (hours <= 0) return err('err.timeZero')
  return ok(distNm / hours)
}
/** Distancia (NM) = velocidad (kn) × tiempo (h) */
export function distance(kn: number, hours: number): R<number> {
  if (kn < 0 || hours < 0) return err('err.negative')
  return ok(kn * hours)
}
/** Tiempo (h) = distancia (NM) / velocidad (kn) */
export function time(distNm: number, kn: number): R<number> {
  if (distNm < 0) return err('err.negative')
  if (kn <= 0) return err('err.speedZero')
  return ok(distNm / kn)
}

export interface FuelResult { hours: number; perHour: number; perDay: number; base: number; reserve: number; total: number }
/**
 * Consumo de una travesía. rate: consumo en t/día (o t/h si perHour = true).
 * Duración = distancia / velocidad. Reserva = % sobre el consumo de la travesía.
 */
export function fuelConsumption(distNm: number, kn: number, rate: number, perHour: boolean, reservePct: number): R<FuelResult> {
  if (distNm < 0 || rate < 0 || reservePct < 0) return err('err.negative')
  if (kn <= 0) return err('err.speedZero')
  if (reservePct > 100) return err('err.reserveMax')
  const hours = distNm / kn
  const perDay = perHour ? rate * 24 : rate
  const ph = perDay / 24
  const base = ph * hours
  const reserve = base * (reservePct / 100)
  return ok({ hours, perHour: ph, perDay, base, reserve, total: base + reserve })
}

export interface EnduranceResult { days: number; nm: number; usable: number; reserve: number; daysRes: number; nmRes: number }
/** Autonomía con el combustible a bordo. Reserva = % del combustible a bordo que no se consume. */
export function endurance(fuelT: number, perDay: number, kn: number, reservePct: number): R<EnduranceResult> {
  if (fuelT < 0 || kn < 0 || reservePct < 0) return err('err.negative')
  if (perDay <= 0) return err('err.consZero')
  if (reservePct >= 100) return err('err.reserveMax')
  const days = fuelT / perDay
  const reserve = fuelT * (reservePct / 100)
  const usable = fuelT - reserve
  const daysRes = usable / perDay
  return ok({ days, nm: days * 24 * kn, usable, reserve, daysRes, nmRes: daysRes * 24 * kn })
}
