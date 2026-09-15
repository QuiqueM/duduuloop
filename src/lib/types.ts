import type { CategoryId } from './categories'

/** Una fila de public.expenses tal como la devuelve Supabase. */
export interface Expense {
  id: string
  spent_on: string
  category: CategoryId
  note: string
  amount_cents: number
  created_at: string
}

/** Lo que manda el formulario de alta. */
export interface NewExpense {
  spent_on: string
  category: CategoryId
  note: string
  amount_cents: number
}

/** Los dos paneles que comparten el filtro de periodo en la pantalla de inicio. */
export type PanelView = 'lista' | 'graficas'
