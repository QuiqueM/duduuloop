<script setup lang="ts">
import { computed, ref } from 'vue'
import CategoryIcon from './CategoryIcon.vue'
import { categoryById } from '@/lib/categories'
import { formatMoney } from '@/lib/money'
import { shortDate } from '@/lib/periods'
import type { Expense } from '@/lib/types'

const props = defineProps<{ expense: Expense; open: boolean }>()
const emit = defineEmits<{ open: []; close: []; delete: [] }>()

/** Lo que se recorre la fila al abrirse: el botón (48) más aire a los lados. */
const ABIERTO = -72
/** A partir de aquí el gesto cuenta como "abrir" y no como "regresar". */
const UMBRAL = -36

const cat = computed(() => categoryById(props.expense.category))

const dragging = ref(false)
const startX = ref(0)
const dx = ref(0)

const tx = computed(() => (dragging.value ? dx.value : props.open ? ABIERTO : 0))

function down(ev: PointerEvent) {
  // Capturar el puntero evita que un arrastre en diagonal se corte al salirse
  // de la fila, que mide apenas ~62px de alto.
  ;(ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId)
  dragging.value = true
  startX.value = ev.clientX
  dx.value = props.open ? ABIERTO : 0
}

function move(ev: PointerEvent) {
  if (!dragging.value) return
  const base = props.open ? ABIERTO : 0
  dx.value = Math.min(0, Math.max(ABIERTO, base + (ev.clientX - startX.value)))
}

function up() {
  if (!dragging.value) return
  const base = props.open ? ABIERTO : 0
  const final = dx.value
  dragging.value = false
  dx.value = 0

  if (Math.abs(final - base) < 6) {
    // Fue un toque, no un arrastre: si estaba abierta, se cierra.
    if (props.open) emit('close')
    return
  }
  if (final < UMBRAL) emit('open')
  else emit('close')
}

function cancel() {
  // Scroll vertical: se cancela sin cambiar si estaba abierta o cerrada.
  dragging.value = false
  dx.value = 0
}
</script>

<template>
  <div class="relative rounded-[19px]">
    <button
      type="button"
      aria-label="Borrar gasto"
      class="absolute right-3 top-1/2 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-black bg-[#E11D48] text-white shadow-[3px_3px_0_#000]"
      @click="emit('delete')"
    >
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5.5 7h13M10 11v5.4M14 11v5.4" />
        <path d="M7.6 7l.8 12.2h7.2L16.4 7M9.6 7V4.8h4.8V7" />
      </svg>
    </button>

    <article
      class="relative flex touch-pan-y items-center gap-3 rounded-[19px] border-2 border-line bg-surface px-3.5 py-3"
      :style="{
        transform: `translateX(${tx}px)`,
        transition: dragging ? 'none' : 'transform .18s ease',
      }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="cancel"
    >
      <div
        class="flex size-[38px] shrink-0 items-center justify-center rounded-[13px] border-2 border-[#3A2029] bg-surface-2 text-neon"
      >
        <CategoryIcon :cat="cat" />
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-[3px]">
        <p class="m-0 truncate text-[14.5px] font-bold text-paper">
          {{ expense.note || cat.name }}
        </p>
        <p class="m-0 text-[11.5px] font-semibold text-muted">
          {{ cat.name }} · {{ shortDate(expense.spent_on) }}
        </p>
      </div>
      <p class="m-0 shrink-0 text-[15px] font-extrabold text-white">
        {{ formatMoney(expense.amount_cents) }}
      </p>
    </article>
  </div>
</template>
