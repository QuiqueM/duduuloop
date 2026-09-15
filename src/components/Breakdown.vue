<script setup lang="ts">
import { computed } from 'vue'
import CategoryIcon from './CategoryIcon.vue'
import { CATEGORIES } from '@/lib/categories'
import { formatMoney, shortMoney } from '@/lib/money'
import { ABR, type Scope } from '@/lib/periods'
import type { Expense } from '@/lib/types'

const props = defineProps<{
  items: Expense[]
  all: Expense[]
  anchor: number
  scope: Scope
}>()

const total = computed(() => props.items.reduce((sum, e) => sum + e.amount_cents, 0))

/**
 * Barras por categoria. El ancho y el porcentaje se miden ambos contra el
 * total del periodo, para que la barra y la cifra digan lo mismo.
 */
const bars = computed(() => {
  const sums = new Map<string, number>()
  for (const e of props.items) {
    sums.set(e.category, (sums.get(e.category) ?? 0) + e.amount_cents)
  }

  return CATEGORIES.filter((c) => sums.has(c.id))
    .map((c) => {
      const cents = sums.get(c.id) ?? 0
      const share = total.value > 0 ? cents / total.value : 0
      return {
        cat: c,
        cents,
        pct: `${Math.round(share * 100)}%`,
        width: `${Math.max(3, Math.round(share * 100))}%`,
      }
    })
    .sort((a, b) => b.cents - a.cents)
})

/** Los seis meses que terminan en el mes del periodo seleccionado. */
const months = computed(() => {
  const anchorDate = new Date(props.anchor)
  const y = anchorDate.getUTCFullYear()
  const m = anchorDate.getUTCMonth()

  const buckets = []
  let max = 1

  for (let back = 5; back >= 0; back--) {
    const start = Date.UTC(y, m - back, 1)
    const end = Date.UTC(y, m - back + 1, 0)
    const cents = props.all.reduce((sum, e) => {
      const t = Date.parse(`${e.spent_on}T00:00:00Z`)
      return t >= start && t <= end ? sum + e.amount_cents : sum
    }, 0)
    if (cents > max) max = cents
    const d = new Date(start)
    buckets.push({
      key: start,
      idx: d.getUTCMonth(),
      year: d.getUTCFullYear(),
      cents,
      isCurrent: back === 0,
    })
  }

  return buckets.map((b) => ({
    key: b.key,
    // El ano solo se marca en enero, para no repetirlo en las seis columnas.
    label: b.idx === 0 ? `${ABR[b.idx]} ${String(b.year).slice(2)}` : ABR[b.idx],
    // La cifra solo tiene sentido cuando el filtro tambien es por mes.
    value: b.isCurrent && props.scope === 'mes' ? shortMoney(b.cents) : '',
    height: `${Math.max(4, Math.round((b.cents / max) * 96))}px`,
    current: b.isCurrent,
  }))
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <section class="flex flex-col gap-3.5">
      <h2 class="m-0 text-[10px] font-extrabold tracking-[1.8px] text-muted-2">POR CATEGORÍA</h2>

      <p v-if="bars.length === 0" class="m-0 py-4 text-[13.5px] font-bold text-[#7A5A68]">
        Sin gastos en este periodo.
      </p>

      <div v-for="b in bars" :key="b.cat.id" class="flex flex-col gap-2">
        <div class="flex items-center gap-2.5">
          <span class="shrink-0 text-neon">
            <CategoryIcon :cat="b.cat" :size="17" />
          </span>
          <span class="flex-1 text-[13.5px] font-bold text-paper">{{ b.cat.name }}</span>
          <span class="shrink-0 text-[11.5px] font-bold text-muted">{{ b.pct }}</span>
          <span class="min-w-[66px] shrink-0 text-right text-[14px] font-extrabold text-white">
            {{ formatMoney(b.cents) }}
          </span>
        </div>
        <div class="h-3 overflow-hidden rounded-md bg-track">
          <div class="h-3 rounded-md bg-neon" :style="{ width: b.width }" />
        </div>
      </div>
    </section>

    <section class="flex flex-col gap-3.5 border-t-2 border-[#2A1620] pt-4">
      <h2 class="m-0 text-[10px] font-extrabold tracking-[1.8px] text-muted-2">ÚLTIMOS 6 MESES</h2>
      <div class="flex h-[142px] items-end gap-2.5">
        <div
          v-for="m in months"
          :key="m.key"
          class="flex h-full flex-1 flex-col items-center justify-end gap-[7px]"
        >
          <span class="min-h-[13px] text-[10px] font-extrabold text-[#FFE4EE]">{{ m.value }}</span>
          <div
            class="w-full rounded-t-[5px] rounded-b-[2px]"
            :class="m.current ? 'bg-neon' : 'bg-neon-dim'"
            :style="{ height: m.height }"
          />
          <span
            class="text-[10.5px] font-extrabold uppercase tracking-[0.4px]"
            :class="m.current ? 'text-[#FFE4EE]' : 'text-muted-2'"
          >
            {{ m.label }}
          </span>
        </div>
      </div>
    </section>
  </div>
</template>
