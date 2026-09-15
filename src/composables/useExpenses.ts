import { computed, ref, watch } from 'vue'
import { supabase } from '@/lib/supabase'
import type { Expense, NewExpense } from '@/lib/types'
import { userId } from './useSession'

const CACHE_PREFIX = 'ddl.expenses.v1.'

const expenses = ref<Expense[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

function cacheKey(uid: string): string {
  return CACHE_PREFIX + uid
}

function readCache(uid: string): Expense[] {
  try {
    const raw = localStorage.getItem(cacheKey(uid))
    return raw ? (JSON.parse(raw) as Expense[]) : []
  } catch {
    return []
  }
}

function writeCache(uid: string, rows: Expense[]): void {
  try {
    localStorage.setItem(cacheKey(uid), JSON.stringify(rows))
  } catch {
    // Modo privado o almacenamiento lleno: la app sigue, solo pierde el offline.
  }
}

/**
 * Se traen TODAS las filas del usuario de un jalon. Una tienda registra unos
 * 30 gastos al mes (~360 al ano), asi que cabe de sobra en memoria y permite
 * filtrar y sumar sin volver a consultar. Si algun dia pasa de ~5.000 filas,
 * el cambio es acotar el select por ano (.gte('spent_on', `${anio}-01-01`)).
 */
async function load(): Promise<void> {
  const uid = userId.value
  if (!uid) return

  const cached = readCache(uid)
  if (cached.length > 0 && expenses.value.length === 0) {
    expenses.value = cached
  }

  loading.value = true
  error.value = null

  const { data, error: err } = await supabase
    .from('expenses')
    .select('id, spent_on, category, note, amount_cents, created_at')
    .order('spent_on', { ascending: false })
    .order('created_at', { ascending: false })

  loading.value = false

  if (err) {
    // Con datos en cache no molestamos: se sigue viendo lo ultimo conocido.
    error.value = expenses.value.length > 0 ? null : 'No se pudieron cargar los gastos.'
    return
  }

  expenses.value = (data ?? []) as Expense[]
  writeCache(uid, expenses.value)
}

/** Mas reciente primero; a igual fecha, lo ultimo capturado arriba. */
function sortRows(a: Expense, b: Expense): number {
  return a.spent_on === b.spent_on
    ? b.created_at.localeCompare(a.created_at)
    : b.spent_on.localeCompare(a.spent_on)
}

async function addExpense(input: NewExpense): Promise<string | null> {
  const uid = userId.value
  if (!uid) return 'Tu sesión expiró. Vuelve a entrar.'

  const { data, error: err } = await supabase
    .from('expenses')
    .insert({ ...input, user_id: uid })
    .select('id, spent_on, category, note, amount_cents, created_at')
    .single()

  if (err) return 'No se pudo guardar el gasto. Revisa tu conexión.'

  const row = data as Expense
  expenses.value = [row, ...expenses.value].sort(sortRows)
  writeCache(uid, expenses.value)
  return null
}

async function removeExpense(id: string): Promise<string | null> {
  const uid = userId.value
  if (!uid) return 'Tu sesión expiró. Vuelve a entrar.'

  const { error: err } = await supabase.from('expenses').delete().eq('id', id)
  if (err) return 'No se pudo borrar el gasto. Revisa tu conexión.'

  expenses.value = expenses.value.filter((e) => e.id !== id)
  writeCache(uid, expenses.value)
  return null
}

/**
 * Deshacer: reinserta la MISMA fila con su id original. El borrado ya viajo a
 * Supabase, asi que esto es un alta nueva; conservar el id mantiene el orden y
 * evita duplicados si el usuario toca Deshacer dos veces.
 */
async function restoreExpense(row: Expense): Promise<string | null> {
  const uid = userId.value
  if (!uid) return 'Tu sesión expiró. Vuelve a entrar.'

  const { data, error: err } = await supabase
    .from('expenses')
    .insert({ ...row, user_id: uid })
    .select('id, spent_on, category, note, amount_cents, created_at')
    .single()

  if (err) return 'No se pudo recuperar el gasto.'

  expenses.value = [data as Expense, ...expenses.value].sort(sortRows)
  writeCache(uid, expenses.value)
  return null
}

function clear(): void {
  const uid = userId.value
  if (uid) {
    try {
      localStorage.removeItem(cacheKey(uid))
    } catch {
      // nada que hacer
    }
  }
  expenses.value = []
}

// Al entrar se carga; al salir se limpia lo que quedo en memoria y en cache.
watch(
  userId,
  (uid, prev) => {
    if (uid) void load()
    else if (prev) expenses.value = []
  },
  { immediate: true },
)

export function useExpenses() {
  return {
    expenses: computed(() => expenses.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    load,
    addExpense,
    removeExpense,
    restoreExpense,
    clear,
  }
}
