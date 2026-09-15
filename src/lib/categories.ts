/**
 * Las categorias de la tienda, con el mismo estilo de trazo en los iconos.
 * Cambiarlas es editar este archivo Y la restriccion `check` de la tabla
 * (ver supabase/schema.sql y supabase/migracion-categorias.sql).
 *
 * El `id` es lo que se guarda en la base; el `name` solo se muestra, asi que
 * renombrar es gratis y no requiere migracion. "otros" debe quedar SIEMPRE al
 * final: es el valor al que cae `categoryById` cuando lee un id desconocido
 * (por ejemplo un gasto viejo de una categoria que ya se retiro).
 */

export type CategoryId = 'merc' | 'insumos' | 'nomina' | 'renta' | 'eventos' | 'otros'

export interface Category {
  id: CategoryId
  name: string
  /** Trazos del icono, rejilla de 24x24, stroke de 2. */
  d1: string
  d2: string
}

export const CATEGORIES: Category[] = [
  { id: 'merc', name: 'Mercancía', d1: 'M9.5 10h5v10.5h-5z', d2: 'M10.6 3.9l3-1.1v7.2h-3z' },
  { id: 'insumos', name: 'Insumos', d1: 'M9.4 3.6h5.2v3H9.4z', d2: 'M8.4 6.6h7.2l.9 13.8H7.5z' },
  { id: 'nomina', name: 'Nóminas', d1: 'M3.4 6.6h17.2v10.8H3.4z', d2: 'M12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 1 0 0-5.2M6.6 12h.01M17.4 12h.01' },
  { id: 'renta', name: 'Renta', d1: 'M4.6 9.6h14.8V20H4.6z', d2: 'M3 9.6l2-5.6h14l2 5.6' },
  { id: 'eventos', name: 'Eventos', d1: 'M4.2 6.4h15.6v13.2H4.2z', d2: 'M4.2 10.4h15.6M8.4 3.8v3.6M15.6 3.8v3.6' },
  { id: 'otros', name: 'Otros', d1: 'M4.6 4.6h7.6l7.8 7.8-7.6 7.6-7.8-7.8z', d2: 'M8.7 8.7h.01' },
]

const BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]))

export function categoryById(id: string): Category {
  return BY_ID.get(id as CategoryId) ?? CATEGORIES[CATEGORIES.length - 1]
}

export function categoryName(id: string): string {
  return categoryById(id).name
}
