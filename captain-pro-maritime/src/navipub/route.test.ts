import { describe, it, expect } from 'vitest'
import { plan, regionPath, toCsv } from './route'
import { PRODUCTS, PORTS } from './data'

describe('NAVIPUB', () => {
  it('ruta de referencia Veracruz – Las Palmas – Rotterdam', () => {
    const p = plan(['veracruz', 'laspalmas', 'rotterdam'])!
    expect(p.regions).toEqual(['GOM', 'FLA', 'NATL', 'CAN', 'IBW', 'BIS', 'CHW', 'DOV', 'NSE'])
    const nums = p.products.map(x => x.number)
    for (const n of ['BA 375', 'BA 4401', 'BA 2863', 'BA 1856', 'BA 122', 'BA 207', 'NP69A', 'NP70', 'NP28', 'NP82 (Vol. J)', 'NP75 (Vol. B)'])
      expect(nums).toContain(n)
    expect(p.us).toBe(false)
    expect(nums).not.toContain('33 CFR 164.33')
    // Distancias razonables (millas por mar, aprox.)
    expect(p.legs[0].nm).toBeGreaterThan(4300)
    expect(p.legs[0].nm).toBeLessThan(4900)
    expect(p.legs[1].nm).toBeGreaterThan(1550)
    expect(p.legs[1].nm).toBeLessThan(1850)
  })
  it('añade la normativa de EE. UU. solo si hay un puerto de EE. UU.', () => {
    const p = plan(['houston', 'veracruz'])!
    expect(p.regions).toEqual(['GOM'])
    expect(p.products.map(x => x.number)).toContain('33 CFR 164.33')
  })
  it('camino inverso', () => {
    expect(regionPath('NSE', 'GOM')!.regions[0]).toBe('NSE')
  })
  it('datos íntegros: ids únicos, enlace y fuente en cada producto, puertos válidos', () => {
    expect(new Set(PRODUCTS.map(p => p.id)).size).toBe(PRODUCTS.length)
    const ports = new Set(PORTS.map(p => p.id))
    for (const p of PRODUCTS) {
      expect(p.url).toMatch(/^https:\/\//)
      expect(p.source.length).toBeGreaterThan(3)
      p.ports?.forEach(id => expect(ports.has(id)).toBe(true))
    }
  })
  it('CSV escapa separadores', () => {
    expect(toCsv([['a;b', 'c"d']])).toBe('"a;b";"c""d"')
  })
})
