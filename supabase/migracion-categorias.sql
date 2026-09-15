-- Cambio de categorías: salen 'envio' y 'ads', entran 'nomina', 'insumos'
-- y 'eventos'. NO borra ni modifica ningún gasto.
-- Pegar en Supabase → SQL Editor → Run, ANTES de desplegar la app nueva.

-- 1) Comprobación. Si aquí aparece 'envio' o 'ads' con cuenta > 0, hay que
--    reasignar esos gastos antes de seguir, por ejemplo:
--      update public.expenses set category = 'otros' where category in ('envio','ads');
select category, count(*) as gastos
from public.expenses
group by category
order by gastos desc;

-- 2) Reemplazar la restricción. Postgres revisa las filas existentes al
--    agregarla: si alguna usa una categoría retirada, esto falla y no cambia
--    nada. Esa es la red de seguridad.
alter table public.expenses
  drop constraint if exists expenses_category_check;

alter table public.expenses
  add constraint expenses_category_check
  check (category in ('merc', 'insumos', 'nomina', 'renta', 'eventos', 'otros'));
