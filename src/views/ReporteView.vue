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
        class="flex size-[42px] shrink-0 cursor-pointer items-center justify-center rounded-[15px] border-[2.5px] border-line-2 bg-[#1F1017]"
        @click="router.back()"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD9E7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
      </button>
      <h1 class="text-sticker m-0 font-display text-[24px] leading-none text-white">Reporte</h1>
    </header>

    <div class="no-scrollbar flex min-h-0 flex-1 flex-col gap-[22px] overflow-x-hidden overflow-y-auto pb-6 pt-6">
      <div class="flex flex-col gap-2.5 px-5">
        <div class="flex gap-2.5">
          <div class="flex min-w-0 flex-1 flex-col gap-2.5">
            <label for="desde" class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">DESDE</label>
            <input
              id="desde"
              v-model="desde"
              type="date"
              :max="hasta || hoy"
              class="h-12 w-full min-w-0 rounded-[15px] border-[2.5px] border-line-2 bg-surface px-3 text-[13.5px] font-bold text-[#FFE4EE] outline-none"
            />
          </div>
          <div class="flex min-w-0 flex-1 flex-col gap-2.5">
            <label for="hasta" class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">HASTA</label>
            <input
              id="hasta"
              v-model="hasta"
              type="date"
              :min="desde"
              :max="hoy"
              class="h-12 w-full min-w-0 rounded-[15px] border-[2.5px] border-line-2 bg-surface px-3 text-[13.5px] font-bold text-[#FFE4EE] outline-none"
            />
          </div>
        </div>
        <div class="mt-[3px] flex gap-2">
          <button
            v-for="p in presets"
            :key="p.label"
            type="button"
            class="h-10 flex-1 cursor-pointer rounded-[14px] border-[2.5px] text-[12.5px] font-extrabold"
            :class="
              desde === p.desde && hasta === p.hasta
                ? 'border-black bg-cream text-on-neon shadow-[3px_3px_0_var(--color-neon)]'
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
        <p class="m-0 text-[15px] font-extrabold text-[#B8909F]">Revisa las fechas</p>
        <p class="m-0 text-[12.5px] font-semibold text-[#7A5A68] text-pretty">
          La fecha de inicio debe ser anterior o igual a la final.
        </p>
      </div>

      <div v-else-if="count === 0" class="flex flex-col items-center gap-2.5 px-10 py-6 text-center">
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#4A2A36" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z" />
          <path d="M13.5 3.5v5h5" />
        </svg>
        <p class="m-0 text-[15px] font-extrabold text-[#B8909F]">No hay gastos entre esas fechas</p>
        <p class="m-0 text-[12.5px] font-semibold text-[#7A5A68] text-pretty">
          Amplía el rango o elige uno de los atajos de arriba.
        </p>
      </div>

      <template v-else>
        <section class="flex flex-col gap-3.5 px-5">
          <h2 class="m-0 text-[10px] font-extrabold tracking-[1.8px] text-muted-2">POR CATEGORÍA</h2>
          <div v-for="b in bars" :key="b.cat.id" class="flex flex-col gap-2">
            <div class="flex items-center gap-2.5">
              <span class="shrink-0 text-neon">
                <CategoryIcon :cat="b.cat" :size="17" />
              </span>
              <span class="flex-1 text-[13.5px] font-bold text-paper">{{ b.cat.name }}</span>
              <span class="shrink-0 text-[11.5px] font-bold text-muted">{{ b.countText }}</span>
              <span class="min-w-[66px] shrink-0 text-right text-[14px] font-extrabold text-white">
                {{ formatMoney(b.cents) }}
              </span>
            </div>
            <div class="h-2.5 overflow-hidden rounded-[5px] bg-track">
              <div class="h-2.5 rounded-[5px] bg-neon" :style="{ width: b.width }" />
            </div>
          </div>
        </section>

        <section class="mx-5 flex flex-col gap-2.5 border-t-2 border-[#2A1620] pt-4">
          <h2 class="m-0 mb-1 text-[10px] font-extrabold tracking-[1.8px] text-muted-2">DETALLE</h2>
          <article
            v-for="e in report?.items"
            :key="e.id"
            class="flex items-center gap-3 rounded-[19px] border-2 border-line bg-surface px-3.5 py-3"
          >
            <div
              class="flex size-[38px] shrink-0 items-center justify-center rounded-[13px] border-2 border-[#3A2029] bg-surface-2 text-neon"
            >
              <CategoryIcon :cat="categoryById(e.category)" />
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-[3px]">
              <p class="m-0 truncate text-[14.5px] font-bold text-paper">
                {{ e.note || categoryById(e.category).name }}
              </p>
              <p class="m-0 text-[11.5px] font-semibold text-muted">
                {{ categoryById(e.category).name }} · {{ shortDate(e.spent_on) }}
              </p>
            </div>
            <p class="m-0 shrink-0 text-[15px] font-extrabold text-white">
              {{ formatMoney(e.amount_cents) }}
            </p>
          </article>
        </section>
      </template>
    </div>

    <div class="pb-safe shrink-0 border-t-2 border-[#1F1017] px-5 pt-3.5">
      <p v-if="errorMsg" class="m-0 mb-2.5 text-[12.5px] font-bold text-[#FFC9DC]">{{ errorMsg }}</p>
      <StickerButton :disabled="!puedeDescargar" @click="descargar">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 4.5v10.5M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
        </svg>
        <span class="text-sticker font-display text-[19px] text-white">
          {{ generando ? 'Generando…' : 'Descargar PDF' }}
        </span>
      </StickerButton>
    </div>
  </main>
</template>
