// Lectura y formato de números. Acepta coma o punto decimal.
export function parseNum(s: string): number | null {
  const t = s.trim().replace(/\s/g, '').replace(',', '.')
  if (t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

export function fmt(n: number, dec = 2, lang = 'es'): string {
  return n.toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', {
    minimumFractionDigits: 0,
    maximumFractionDigits: dec,
    useGrouping: true,
  })
}

/** Horas decimales → { d, h, m } redondeado al minuto. */
export function splitHours(hours: number) {
  const totalMin = Math.round(hours * 60)
  const d = Math.floor(totalMin / 1440)
  const h = Math.floor((totalMin % 1440) / 60)
  const m = totalMin % 60
  return { d, h, m }
}
