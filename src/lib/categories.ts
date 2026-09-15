/**
 * Las cinco categorias del diseno, con el mismo path de SVG que se dibujo en
 * los artboards. Son fijas a proposito: cambiarlas es editar este archivo y
 * el CHECK de la tabla en supabase/schema.sql.
 */

export type CategoryId = 'merc' | 'renta' | 'envio' | 'ads' | 'otros'

export interface Category {
  id: CategoryId
  name: string
  /** Trazos del icono, rejilla de 24x24, stroke de 2. */
  d1: string
  d2: string
}

export const CATEGORIES: Category[] = [
  { id: 'merc', name: 'Mercancía', d1: 'M9.5 10h5v10.5h-5z', d2: 'M10.6 3.9l3-1.1v7.2h-3z' },
  { id: 'renta', name: 'Renta', d1: 'M4.6 9.6h14.8V20H4.6z', d2: 'M3 9.6l2-5.6h14l2 5.6' },
  { id: 'envio', name: 'Envíos', d1: 'M12 3.6l8 4v8.8l-8 4-8-4V7.6z', d2: 'M4 7.6l8 4 8-4M12 11.6v8.8' },
  { id: 'ads', name: 'Publicidad', d1: 'M4 10v4.4h4l6 3.9V6.1l-6 3.9z', d2: 'M17.4 9.3a4.2 4.2 0 0 1 0 6.1' },
  { id: 'otros', name: 'Otros', d1: 'M4.6 4.6h7.6l7.8 7.8-7.6 7.6-7.8-7.8z', d2: 'M8.7 8.7h.01' },
]

const BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]))

export function categoryById(id: string): Category {
  return BY_ID.get(id as CategoryId) ?? CATEGORIES[CATEGORIES.length - 1]
}

export function categoryName(id: string): string {
  return categoryById(id).name
}
