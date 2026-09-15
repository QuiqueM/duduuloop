/**
 * Calculo de periodos: portado tal cual desde los artboards del diseno
 * (design/Main.dc.html, bloque <script data-dc-script>), donde ya quedo
 * revisado. Reglas que importan:
 *  - las semanas van de domingo a sabado (es-MX);
 *  - navegar por mes o ano normaliza el dia a 1, para que no se pierdan
 *    los dias 29-31 al pasar por febrero;
 *  - todo se maneja como marca de tiempo UTC a medianoche, asi que la
 *    aritmetica en milisegundos no se rompe con el horario de verano.
 */

export type Scope = 'dia' | 'semana' | 'mes' | 'anio'

export interface ScopeOption {
  id: Scope
  label: string
}

export const SCOPES: ScopeOption[] = [
  { id: 'dia', label: 'Día' },
  { id: 'semana', label: 'Semana' },
  { id: 'mes', label: 'Mes' },
  { id: 'anio', label: 'Año' },
]

export const DAY = 86_400_000

export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

export const ABR = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
]

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

/** Rango cerrado [inicio, fin], ambos a medianoche UTC. */
export type Range = readonly [number, number]

/** Hoy, tomado del calendario local del telefono, como marca UTC. */
export function todayStamp(): number {
  const now = new Date()
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
}

/** 'YYYY-MM-DD' -> marca UTC. */
export function parseDay(iso: string): number {
  const p = iso.split('-')
  return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]))
}

/** Marca UTC -> 'YYYY-MM-DD' (lo que espera la columna `date` de Postgres). */
export function toISODate(stamp: number): string {
  return new Date(stamp).toISOString().slice(0, 10)
}

export function cap1(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function rangeFor(scope: Scope, anchor: number): Range {
  const d = new Date(anchor)
  const y = d.getUTCFullYear()
  const m = d.getUTCMonth()

  if (scope === 'dia') return [anchor, anchor]
  if (scope === 'semana') {
    const start = anchor - d.getUTCDay() * DAY
    return [start, start + 6 * DAY]
  }
  if (scope === 'mes') return [Date.UTC(y, m, 1), Date.UTC(y, m + 1, 0)]
  return [Date.UTC(y, 0, 1), Date.UTC(y, 11, 31)]
}

export function shiftBy(scope: Scope, anchor: number, delta: number): number {
  const d = new Date(anchor)
  const y = d.getUTCFullYear()
  const m = d.getUTCMonth()

  if (scope === 'dia') return anchor + delta * DAY
  if (scope === 'semana') return anchor + delta * 7 * DAY
  if (scope === 'mes') return Date.UTC(y, m + delta, 1)
  return Date.UTC(y + delta, m, 1)
}

export function labelFor(scope: Scope, range: Range): string {
  const a = new Date(range[0])
  const b = new Date(range[1])

  if (scope === 'dia') {
    return cap1(`${DIAS[a.getUTCDay()]} ${a.getUTCDate()} de ${MESES[a.getUTCMonth()]}`)
  }
  if (scope === 'semana') {
    if (a.getUTCMonth() === b.getUTCMonth()) {
      return `${a.getUTCDate()} – ${b.getUTCDate()} ${ABR[a.getUTCMonth()]}`
    }
    return `${a.getUTCDate()} ${ABR[a.getUTCMonth()]} – ${b.getUTCDate()} ${ABR[b.getUTCMonth()]}`
  }
  if (scope === 'mes') return cap1(`${MESES[a.getUTCMonth()]} ${a.getUTCFullYear()}`)
  return String(a.getUTCFullYear())
}

/** Fecha corta para la fila de un gasto: "14 sep". */
export function shortDate(iso: string): string {
  const d = new Date(parseDay(iso))
  return `${d.getUTCDate()} ${ABR[d.getUTCMonth()]}`
}

/** Fecha con ano para la confirmacion de alta: "14 sep 2026". */
export function prettyDate(iso: string): string {
  const d = new Date(parseDay(iso))
  return `${d.getUTCDate()} ${ABR[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** Evita navegar hacia periodos que todavia no ocurren. */
export function canGoNext(scope: Scope, anchor: number, now = todayStamp()): boolean {
  return rangeFor(scope, shiftBy(scope, anchor, 1))[0] <= now
}
