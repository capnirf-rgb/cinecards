// Factores exactos o normalizados (BIPM / NIST). Cada unidad → unidad base del grupo.
export type Group = 'length' | 'speed' | 'mass' | 'volume' | 'temp' | 'pressure'
export const UNITS: Record<Group, { id: string; f: number }[]> = {
  length: [
    { id: 'nm', f: 1852 }, { id: 'km', f: 1000 }, { id: 'm', f: 1 }, { id: 'ft', f: 0.3048 },
    { id: 'mi', f: 1609.344 }, { id: 'cable', f: 185.2 }, { id: 'fathom', f: 1.8288 }, { id: 'yd', f: 0.9144 },
  ],
  speed: [
    { id: 'kn', f: 1852 / 3600 }, { id: 'kmh', f: 1 / 3.6 }, { id: 'ms', f: 1 }, { id: 'mph', f: 0.44704 },
  ],
  mass: [
    { id: 't', f: 1000 }, { id: 'kg', f: 1 }, { id: 'lb', f: 0.45359237 }, { id: 'lt', f: 1016.0469088 }, { id: 'st', f: 907.18474 },
  ],
  volume: [
    { id: 'l', f: 0.001 }, { id: 'm3', f: 1 }, { id: 'usgal', f: 0.003785411784 }, { id: 'impgal', f: 0.00454609 },
    { id: 'bbl', f: 0.158987294928 },
  ],
  temp: [{ id: 'c', f: 1 }, { id: 'f', f: 1 }, { id: 'k', f: 1 }],
  pressure: [
    { id: 'hpa', f: 100 }, { id: 'mbar', f: 100 }, { id: 'kpa', f: 1000 }, { id: 'bar', f: 100000 },
    { id: 'psi', f: 6894.757293168 }, { id: 'inhg', f: 3386.389 }, { id: 'mmhg', f: 133.322387415 }, { id: 'atm', f: 101325 },
  ],
}

function toK(v: number, u: string) { return u === 'c' ? v + 273.15 : u === 'f' ? (v - 32) * 5 / 9 + 273.15 : v }
function fromK(k: number, u: string) { return u === 'c' ? k - 273.15 : u === 'f' ? (k - 273.15) * 9 / 5 + 32 : k }

export function convert(g: Group, v: number, from: string, to: string): number | null {
  if (g === 'temp') {
    const k = toK(v, from)
    if (k < 0) return null // por debajo del cero absoluto
    return fromK(k, to)
  }
  const a = UNITS[g].find(u => u.id === from), b = UNITS[g].find(u => u.id === to)
  if (!a || !b) return null
  return (v * a.f) / b.f
}
