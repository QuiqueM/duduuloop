<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import CategoryIcon from '@/components/CategoryIcon.vue'
import StickerButton from '@/components/StickerButton.vue'
import TotalCard from '@/components/TotalCard.vue'
import { useExpenses } from '@/composables/useExpenses'
import { categoryById } from '@/lib/categories'
import { formatMoney } from '@/lib/money'
import { rangeFor, shiftBy, shortDate, toISODate, todayStamp } from '@/lib/periods'
import { buildReport, saveReportPdf } from '@/lib/report'

const router = useRouter()
const { expenses } = useExpenses()

const hoyStamp = todayStamp()
const hoy = toISODate(hoyStamp)

/** Los atajos cortan en hoy: no tiene caso reportar dias que no han pasado. */
const presets = (() => {
  const mes = rangeFor('mes', hoyStamp)
  const pasado = rangeFor('mes', shiftBy('mes', hoyStamp, -1))
  const anio = rangeFor('anio', hoyStamp)
  return [
    { label: 'Este mes', desde: toISODate(mes[0]), hasta: hoy },
    { label: 'Mes pasado', desde: toISODate(pasado[0]), hasta: toISODate(pasado[1]) },
    { label: 'Este año', desde: toISODate(anio[0]), hasta: hoy },
  ]
})()

const desde = ref(presets[0].desde)
const hasta = ref(presets[0].hasta)

const generando = ref(false)
const errorMsg = ref<string | null>(null)

// El input de fecha puede quedar vacio si el usuario lo borra.
const rangoValido = computed(() => desde.value !== '' && hasta.value !== '' && desde.value <= hasta.value)

const report = computed(() =>
  rangoValido.value ? buildReport(expenses.value, desde.value, hasta.value) : null,
)

const count = computed(() => report.value?.items.length ?? 0)
const puedeDescargar = computed(() => count.value > 0 && !generando.value)

const detalle = computed(() =>
  rangoValido.value ? `${shortDate(desde.value)} – ${shortDate(hasta.value)}` : undefined,
)

const bars = computed(() => {
  const r = report.value
  if (!r) return []
  const max = Math.max(...r.byCategory.map((c) => c.cents))
  return r.byCategory.map((c) => ({
    ...c,
    countText: c.count === 1 ? '1 gasto' : `${c.count} gastos`,
    width: `${Math.max(4, Math.round((c.cents / max) * 100))}%`,
  }))
})

function elegir(p: { desde: string; hasta: string }) {
  desde.value = p.desde
  hasta.value = p.hasta
}

async function descargar() {
  const r = report.value
  if (!r || !puedeDescargar.value) return
  generando.value = true
  errorMsg.value = null
  try {
    await saveReportPdf(r)
  } catch {
    errorMsg.value = 'No se pudo generar el PDF. Intenta de nuevo.'
  } finally {
    generando.value = false
  }
}
</script>

<template>
  <main class="relative flex h-full flex-col overflow-hidden">
    <header class="flex shrink-0 items-center gap-3 px-5 pt-5">
      <button
        type="button"
        aria-label="Regresar"
        class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-2 bg-surface text-fg"
        @click="router.back()"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
      </button>
      <h1 class="m-0 font-display text-[28px] font-extrabold leading-none tracking-[-1px] text-fg">Reporte</h1>
    </header>

    <div class="no-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto pb-6 pt-[22px]">
      <div class="flex flex-col gap-2.5 px-5">
        <div class="flex gap-2.5">
          <div class="flex min-w-0 flex-1 flex-col gap-2.5">
            <label for="desde" class="text-[10.5px] font-bold tracking-[2px] text-label">DESDE</label>
            <input
              id="desde"
              v-model="desde"
              type="date"
              :max="hasta || hoy"
              class="h-12 w-full min-w-0 rounded-[14px] border-[1.5px] border-line-2 bg-surface px-3 text-[14px] font-semibold text-fg outline-none focus:border-fg"
            />
          </div>
          <div class="flex min-w-0 flex-1 flex-col gap-2.5">
            <label for="hasta" class="text-[10.5px] font-bold tracking-[2px] text-label">HASTA</label>
            <input
              id="hasta"
              v-model="hasta"
              type="date"
              :min="desde"
              :max="hoy"
              class="h-12 w-full min-w-0 rounded-[14px] border-[1.5px] border-line-2 bg-surface px-3 text-[14px] font-semibold text-fg outline-none focus:border-fg"
            />
          </div>
        </div>
        <div class="flex gap-1.5">
          <button
            v-for="p in presets"
            :key="p.label"
            type="button"
            class="h-11 flex-1 cursor-pointer rounded-full border-[1.5px] text-[13px] font-bold"
            :class="
              desde === p.desde && hasta === p.hasta
                ? 'border-chip bg-chip text-on-accent shadow-[3px_3px_0_var(--color-accent)]'
                : 'border-line-2 bg-surface text-muted'
            "
            @click="elegir(p)"
          >
            {{ p.label }}
          </button>
        </div>
      </div>

      <TotalCard label="TOTAL DEL REPORTE" :total="report?.total ?? 0" :count="count" :detail="detalle" />

      <div v-if="!rangoValido" class="flex flex-col items-center gap-2.5 px-10 py-6 text-center">
        <p class="m-0 font-display text-[18px] font-extrabold text-fg">Revisa las fechas</p>
        <p class="m-0 text-[13px] font-medium text-muted text-pretty">
          La fecha de inicio debe ser anterior o igual a la final.
        </p>
      </div>

      <div v-else-if="count === 0" class="flex flex-col items-center gap-2.5 px-10 py-6 text-center">
        <svg width="64" height="23" viewBox="0 0 96 34" aria-hidden="true">
          <ellipse cx="48" cy="17" rx="42" ry="11" fill="none" stroke="var(--color-halo)" stroke-width="7" />
        </svg>
        <p class="m-0 font-display text-[18px] font-extrabold text-fg">No hay gastos entre esas fechas</p>
        <p class="m-0 text-[13px] font-medium text-muted text-pretty">
          Amplía el rango o elige uno de los atajos de arriba.
        </p>
      </div>

      <template v-else>
        <section class="mx-5 flex flex-col gap-3.5 rounded-[20px] border-[1.5px] border-line bg-surface p-[18px]">
          <h2 class="m-0 text-[10.5px] font-bold tracking-[2px] text-label">POR CATEGORÍA</h2>
          <div v-for="b in bars" :key="b.cat.id" class="flex flex-col gap-2">
            <div class="flex items-center gap-2.5">
              <span class="shrink-0 text-accent">
                <CategoryIcon :cat="b.cat" :size="17" />
              </span>
              <span class="flex-1 text-[13.5px] font-semibold text-fg">{{ b.cat.name }}</span>
              <span class="shrink-0 text-[12px] font-medium text-muted">{{ b.countText }}</span>
              <span class="min-w-[68px] shrink-0 text-right font-display text-[15px] font-bold text-fg">
                {{ formatMoney(b.cents) }}
              </span>
            </div>
            <div class="h-2.5 overflow-hidden rounded-full bg-track">
              <div class="h-2.5 rounded-full bg-accent" :style="{ width: b.width }" />
            </div>
          </div>
        </section>

        <section class="mx-5 flex flex-col gap-2">
          <h2 class="m-0 my-1 text-[10.5px] font-bold tracking-[2px] text-label">DETALLE</h2>
          <article
            v-for="e in report?.items"
            :key="e.id"
            class="flex items-center gap-3 rounded-[18px] border-[1.5px] border-line bg-surface px-3.5 py-3"
          >
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-tint text-accent"
            >
              <CategoryIcon :cat="categoryById(e.category)" />
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-[3px]">
              <p class="m-0 truncate text-[14.5px] font-semibold text-fg">
                {{ e.note || categoryById(e.category).name }}
              </p>
              <p class="m-0 text-[12px] font-medium text-muted">
                {{ categoryById(e.category).name }} · {{ shortDate(e.spent_on) }}
              </p>
            </div>
            <p class="m-0 shrink-0 font-display text-[16px] font-bold tracking-[-0.3px] text-fg">
              {{ formatMoney(e.amount_cents) }}
            </p>
          </article>
        </section>
      </template>
    </div>

    <div class="pb-safe shrink-0 border-t-[1.5px] border-line bg-bg px-5 pt-3.5">
      <p v-if="errorMsg" class="m-0 mb-2.5 text-[12.5px] font-bold text-danger">{{ errorMsg }}</p>
      <StickerButton :disabled="!puedeDescargar" @click="descargar">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 4.5v10.5M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
        </svg>
        <span class="font-display text-[19px] font-extrabold tracking-[-0.3px]">
          {{ generando ? 'Generando…' : 'Descargar PDF' }}
        </span>
      </StickerButton>
    </div>
  </main>
</template>
