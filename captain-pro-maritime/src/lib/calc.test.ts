import { describe, it, expect } from 'vitest'
import { speed, distance, time, fuelConsumption, endurance } from './calc'
import { convert } from './units'
import { parseCoord, toDDM, toDMS, toDD } from './coords'
import { greatCircle, rhumbLine } from './nav'
import { parseHHMM, wallToUtc, fmtOffset, fmtZone } from './time'
import { parseNum, splitHours } from './num'

const v = (r: any) => (r.ok ? r.value : NaN)

describe('velocidad, distancia, tiempo', () => {
  it('fórmulas', () => {
    expect(v(speed(240, 20))).toBe(12)
    expect(v(distance(12.5, 8))).toBe(100)
    expect(v(time(5000, 12.5))).toBe(400)
  })
  it('evita divisiones entre cero', () => {
    expect(speed(10, 0).ok).toBe(false)
    expect(time(10, 0).ok).toBe(false)
    expect(distance(-1, 2).ok).toBe(false)
  })
})

describe('combustible', () => {
  it('consumo de travesía con reserva', () => {
    const r = fuelConsumption(2400, 12, 24, false, 10)
    expect(r.ok).toBe(true)
    if (r.ok) { expect(r.value.hours).toBe(200); expect(r.value.base).toBeCloseTo(200); expect(r.value.total).toBeCloseTo(220) }
    const h = fuelConsumption(120, 12, 1.5, true, 0)
    if (h.ok) expect(h.value.total).toBeCloseTo(15)
  })
  it('autonomía', () => {
    const r = endurance(300, 20, 12, 10)
    if (!r.ok) throw 0
    expect(r.value.days).toBe(15)
    expect(r.value.nm).toBe(4320)
    expect(r.value.daysRes).toBeCloseTo(13.5)
    expect(r.value.nmRes).toBeCloseTo(3888)
    expect(endurance(300, 0, 12, 0).ok).toBe(false)
  })
})

describe('unidades', () => {
  it('conversiones', () => {
    expect(convert('length', 1, 'nm', 'km')).toBeCloseTo(1.852, 10)
    expect(convert('length', 1, 'nm', 'ft')).toBeCloseTo(6076.115, 3)
    expect(convert('speed', 10, 'kn', 'kmh')).toBeCloseTo(18.52, 10)
    expect(convert('speed', 1, 'kn', 'ms')).toBeCloseTo(0.514444, 6)
    expect(convert('temp', 100, 'c', 'f')).toBeCloseTo(212, 10)
    expect(convert('temp', -300, 'c', 'f')).toBeNull()
    expect(convert('pressure', 1013.25, 'hpa', 'inhg')).toBeCloseTo(29.92, 2)
    expect(convert('volume', 1, 'm3', 'bbl')).toBeCloseTo(6.2898, 4)
  })
})

describe('coordenadas', () => {
  it('lee formatos', () => {
    expect(v(parseCoord('19 12.5 N', 'lat'))).toBeCloseTo(19.208333, 6)
    expect(v(parseCoord('096°08\'00"W', 'lon'))).toBeCloseTo(-96.133333, 6)
    expect(v(parseCoord('-28.15', 'lat'))).toBeCloseTo(-28.15, 6)
    expect(v(parseCoord('51 54 30 N', 'lat'))).toBeCloseTo(51.908333, 6)
    expect(v(parseCoord('4 30 O', 'lon'))).toBeCloseTo(-4.5, 6)
  })
  it('valida', () => {
    expect(parseCoord('91 N', 'lat').ok).toBe(false)
    expect(parseCoord('181 E', 'lon').ok).toBe(false)
    expect(parseCoord('19 61 N', 'lat').ok).toBe(false)
    expect(parseCoord('19 N', 'lon').ok).toBe(false)
    expect(parseCoord('abc', 'lat').ok).toBe(false)
  })
  it('formatea sin 60 minutos', () => {
    expect(toDDM(19.9999999, 'lat')).toBe("20° 00.0000' N")
    expect(toDMS(-96.1333333, 'lon')).toBe('096° 08\' 00.00" W')
    expect(toDD(-0.5, 'lat')).toBe('0.500000° S')
  })
})

describe('navegación', () => {
  it('ortodrómica conocida (1° de meridiano = 60 NM aprox.)', () => {
    const g = greatCircle(0, 0, 1, 0)
    expect(g.dist).toBeCloseTo(60.04, 1)
    expect(g.initial).toBeCloseTo(0, 6)
  })
  it('ortodrómica vs loxodrómica', () => {
    const g = greatCircle(19.2, -96.13, 28.15, -15.42)
    const r = rhumbLine(19.2, -96.13, 28.15, -15.42)
    expect(g.dist).toBeLessThan(r.dist)
    expect(r.course).toBeGreaterThan(0)
    expect(r.course).toBeLessThan(90)
    const e = rhumbLine(0, 0, 0, 10)
    expect(e.course).toBeCloseTo(90, 6)
    expect(e.dist).toBeCloseTo(600.4, 0)
  })
})

describe('tiempo', () => {
  it('24 h y desfases', () => {
    expect(parseHHMM('23:59')).toBe(1439)
    expect(parseHHMM('24:00')).toBeNull()
    expect(parseHHMM('0830')).toBe(510)
    const t = wallToUtc('2026-12-09', 8 * 60, -6)!
    expect(fmtOffset(t, 0)).toBe('2026-12-09 14:00')
    expect(fmtOffset(t, 1)).toBe('2026-12-09 15:00')
    expect(fmtZone(Date.UTC(2026, 6, 1, 12), 'Europe/Amsterdam')?.text).toBe('2026-07-01 14:00')
  })
  it('números y horas', () => {
    expect(parseNum('12,5')).toBe(12.5)
    expect(parseNum('1e3')).toBeNull()
    expect(splitHours(25.5)).toEqual({ d: 1, h: 1, m: 30 })
  })
})
