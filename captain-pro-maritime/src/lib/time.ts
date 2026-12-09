// Tiempos: todo se calcula en UTC (ms). La hora del buque es UTC + desfase (horas, admite medias).
export const pad2 = (n: number) => String(n).padStart(2, '0')

/** "HH:MM" en 24 h → minutos, o null. */
export function parseHHMM(s: string): number | null {
  const m = s.trim().match(/^(\d{1,2})[:.h]?(\d{2})$/)
  if (!m) return null
  const h = +m[1], mi = +m[2]
  if (h > 23 || mi > 59) return null
  return h * 60 + mi
}

/** Fecha "YYYY-MM-DD" + minutos del día + desfase UTC (h) → ms UTC. */
export function wallToUtc(date: string, minutes: number, offsetH: number): number | null {
  const m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  return Date.UTC(+m[1], +m[2] - 1, +m[3], 0, minutes) - offsetH * 3600000
}

/** ms UTC → "YYYY-MM-DD HH:MM" en el desfase dado. */
export function fmtOffset(ms: number, offsetH: number): string {
  const d = new Date(ms + offsetH * 3600000)
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`
}

/** ms UTC → "YYYY-MM-DD HH:MM" en una zona IANA (incluye horario de verano). */
export function fmtZone(ms: number, tz: string): { text: string; offset: string } | null {
  try {
    const f = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
      hourCycle: 'h23', timeZoneName: 'longOffset',
    })
    const p = Object.fromEntries(f.formatToParts(new Date(ms)).map(x => [x.type, x.value]))
    const off = (p.timeZoneName || 'GMT').replace('GMT', 'UTC') || 'UTC'
    return { text: `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`, offset: off === 'UTC' ? 'UTC±00:00' : off }
  } catch {
    return null
  }
}

/** "+05:30" para un desfase en horas. */
export function offsetLabel(h: number): string {
  const s = h < 0 ? '−' : '+'
  const a = Math.abs(h)
  return `UTC${s}${pad2(Math.floor(a))}:${pad2(Math.round((a % 1) * 60))}`
}

export const OFFSETS: number[] = []
for (let h = -12; h <= 14; h += 0.5) OFFSETS.push(h)
OFFSETS.push(5.75, 8.75, 12.75)
OFFSETS.sort((a, b) => a - b)

export function zones(): string[] {
  try {
    // @ts-ignore — disponible en navegadores modernos
    const z: string[] = Intl.supportedValuesOf('timeZone')
    return z.includes('UTC') ? z : ['UTC', ...z]
  } catch {
    return ['UTC', 'America/Mexico_City', 'Atlantic/Canary', 'Europe/Madrid', 'Europe/Amsterdam', 'America/New_York']
  }
}
