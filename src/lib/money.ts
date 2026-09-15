/**
 * Los montos viven en centavos (enteros) de punta a punta: la columna
 * `amount_cents` de Postgres, el estado de la app y estas funciones.
 * Sumar enteros no acumula error de redondeo; los flotantes si.
 */

const GROUP = /\B(?=(\d{3})+(?!\d))/g

/** 184050 -> "$1,840.50" ; 184000 -> "$1,840" */
export function formatMoney(cents: number): string {
  const neg = cents < 0
  const abs = Math.abs(Math.round(cents))
  const whole = Math.floor(abs / 100)
  const rest = abs % 100
  const body = String(whole).replace(GROUP, ',')
  const tail = rest === 0 ? '' : `.${String(rest).padStart(2, '0')}`
  return `${neg ? '-' : ''}$${body}${tail}`
}

/** Version compacta para las columnas del grafico: 2186500 -> "$21.9k" */
export function shortMoney(cents: number): string {
  const pesos = Math.round(cents / 100)
  if (pesos >= 1000) return `$${Math.round(pesos / 100) / 10}k`
  return formatMoney(cents)
}

/**
 * Lo que el usuario teclea -> centavos. Acepta "1840", "1,840.50", "1840,50".
 * Devuelve null si no hay un monto positivo valido.
 */
export function toCents(input: string): number | null {
  const cleaned = input.trim().replace(/\s/g, '').replace(/,(\d{1,2})$/, '.$1').replace(/,/g, '')
  if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === '' || cleaned === '.') return null
  const value = Number(cleaned)
  if (!Number.isFinite(value) || value <= 0) return null
  return Math.round(value * 100)
}
