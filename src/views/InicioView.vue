<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import Breakdown from '@/components/Breakdown.vue'
import ExpenseList from '@/components/ExpenseList.vue'
import HeroLogo from '@/components/HeroLogo.vue'
import PeriodNav from '@/components/PeriodNav.vue'
import PeriodTabs from '@/components/PeriodTabs.vue'
import StickerButton from '@/components/StickerButton.vue'
import TotalCard from '@/components/TotalCard.vue'
import ViewSwitch from '@/components/ViewSwitch.vue'
import { useExpenses } from '@/composables/useExpenses'
import { useSession } from '@/composables/useSession'
import {
  canGoNext,
  labelFor,
  parseDay,
  rangeFor,
  shiftBy,
  todayStamp,
  type Scope,
} from '@/lib/periods'
import type { Expense, PanelView } from '@/lib/types'

const VIEW_KEY = 'ddl.view'

const { expenses, error, load, clear, removeExpense, restoreExpense } = useExpenses()
const { signOut } = useSession()

const scope = ref<Scope>('mes')
const anchor = ref(todayStamp())

// Abre donde el usuario la dejo la ultima vez.
const view = ref<PanelView>(
  (() => {
    try {
      return localStorage.getItem(VIEW_KEY) === 'graficas' ? 'graficas' : 'lista'
    } catch {
      return 'lista'
    }
  })(),
)

watch(view, (v) => {
  try {
    localStorage.setItem(VIEW_KEY, v)
  } catch {
    // sin almacenamiento: se queda solo para esta sesion
  }
})

const range = computed(() => rangeFor(scope.value, anchor.value))
const rangeLabel = computed(() => labelFor(scope.value, range.value))
const canNext = computed(() => canGoNext(scope.value, anchor.value))

const periodItems = computed(() =>
  expenses.value.filter((e) => {
    const t = parseDay(e.spent_on)
    return t >= range.value[0] && t <= range.value[1]
  }),
)

const total = computed(() => periodItems.value.reduce((sum, e) => sum + e.amount_cents, 0))
const panelTitle = computed(() => (view.value === 'lista' ? 'Movimientos' : 'Desglose'))

const borrado = ref<Expense | null>(null)
const aviso = ref<string | null>(null)
let relojBorrado: ReturnType<typeof setTimeout> | undefined
let relojAviso: ReturnType<typeof setTimeout> | undefined

function mostrarAviso(texto: string) {
  aviso.value = texto
  clearTimeout(relojAviso)
  relojAviso = setTimeout(() => {
    aviso.value = null
  }, 4000)
}

async function borrar(e: Expense) {
  const err = await removeExpense(e.id)
  if (err) {
    mostrarAviso(err)
    return
  }
  borrado.value = e
  clearTimeout(relojBorrado)
  relojBorrado = setTimeout(() => {
    borrado.value = null
  }, 5000)
}

async function deshacer() {
  const fila = borrado.value
  if (!fila) return
  borrado.value = null
  clearTimeout(relojBorrado)
  const err = await restoreExpense(fila)
  if (err) mostrarAviso(err)
}

async function salir() {
  clear()
  await signOut()
}

function go(delta: number) {
  if (delta > 0 && !canNext.value) return
  anchor.value = shiftBy(scope.value, anchor.value, delta)
}

// Al volver el internet o al regresar a la app, refresca por si se registro
// un gasto desde otro telefono.
function refresh() {
  if (document.visibilityState === 'visible') void load()
}

onMounted(() => {
  window.addEventListener('online', refresh)
  document.addEventListener('visibilitychange', refresh)
})

onUnmounted(() => {
  window.removeEventListener('online', refresh)
  document.removeEventListener('visibilitychange', refresh)
  clearTimeout(relojBorrado)
  clearTimeout(relojAviso)
})
</script>

<template>
  <main class="relative h-full overflow-hidden">
    <!-- Scrollea la pantalla completa; solo el filtro de periodo se queda pegado. -->
    <div class="no-scrollbar h-full overflow-y-auto pb-[130px]">
      <div class="relative">
        <HeroLogo />
        <RouterLink
          to="/reporte"
          aria-label="Generar reporte"
          class="absolute left-4 top-3 z-10 flex size-10 items-center justify-center rounded-[14px] border-2 border-line-2 bg-[#1F1017]/70 text-muted backdrop-blur-sm hover:text-muted"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z" />
            <path d="M13.5 3.5v5h5M9 13h6M9 16.5h4" />
          </svg>
        </RouterLink>
        <button
          type="button"
          aria-label="Cerrar sesión"
          class="absolute right-4 top-3 z-10 flex size-10 cursor-pointer items-center justify-center rounded-[14px] border-2 border-line-2 bg-[#1F1017]/70 text-muted backdrop-blur-sm"
          @click="salir"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 4.5h3.5A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5H15M10 16l-4-4 4-4M6 12h10" />
          </svg>
        </button>
      </div>

      <TotalCard :total="total" :count="periodItems.length" />

      <!-- Fondo solido obligatorio: las filas pasan por debajo al scrollear. -->
      <div class="sticky top-0 z-10 bg-ink pb-3">
        <PeriodTabs v-model="scope" />
        <PeriodNav :label="rangeLabel" :can-next="canNext" @prev="go(-1)" @next="go(1)" />
      </div>

      <div class="flex items-center justify-between gap-3 px-5 pt-1">
        <h1 class="m-0 text-[13px] font-extrabold tracking-[0.3px] text-paper">{{ panelTitle }}</h1>
        <ViewSwitch v-model="view" />
      </div>

      <div class="px-5 pt-4">
        <p v-if="error" class="m-0 mb-3 text-[12.5px] font-bold text-neon">{{ error }}</p>
        <ExpenseList v-if="view === 'lista'" :items="periodItems" @delete="borrar" />
        <Breakdown v-else :items="periodItems" :all="expenses" :anchor="anchor" :scope="scope" />
      </div>
    </div>

    <div
      v-if="borrado || aviso"
      class="pointer-events-none absolute inset-x-5 bottom-[104px] z-20 flex items-center justify-between gap-3 rounded-[17px] border-2 border-[#3A2029] bg-surface-2 px-4 py-3 shadow-[0_10px_26px_rgba(0,0,0,0.5)]"
    >
      <p class="m-0 text-[13px] font-bold text-[#FFE4EE]">{{ aviso ?? 'Gasto eliminado' }}</p>
      <button
        v-if="borrado"
        type="button"
        class="pointer-events-auto cursor-pointer border-none bg-transparent text-[13px] font-extrabold tracking-[0.3px] text-neon"
        @click="deshacer"
      >
        Deshacer
      </button>
    </div>

    <div
      class="pb-safe pointer-events-none absolute inset-x-0 bottom-0 px-5 pt-[18px]"
      style="background: linear-gradient(to top, var(--color-ink) 64%, transparent)"
    >
      <StickerButton to="/nuevo" class="pointer-events-auto">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" aria-hidden="true">
          <path d="M12 5.5v13M5.5 12h13" />
        </svg>
        <span class="text-sticker font-display text-[19px] text-white">Nuevo gasto</span>
      </StickerButton>
    </div>
  </main>
</template>
