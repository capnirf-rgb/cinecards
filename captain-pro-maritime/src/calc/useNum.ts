import { parseNum } from '../lib/num'
/** Lee un campo: vacío → null sin error; inválido → error. */
export function readNum(s: string): { v: number | null; e: string | null } {
  if (s.trim() === '') return { v: null, e: null }
  const v = parseNum(s)
  return v === null ? { v: null, e: 'err.number' } : { v, e: null }
}
