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
  <div class="flex flex-col gap-[22px]">
    <section class="flex flex-col gap-3.5 rounded-[20px] border-[1.5px] border-line bg-surface p-[18px]">
      <h2 class="m-0 text-[10.5px] font-bold tracking-[2px] text-label">POR CATEGORÍA</h2>

      <p v-if="bars.length === 0" class="m-0 py-3 text-[13.5px] font-medium text-muted">
        Sin gastos en este periodo.
      </p>

      <div v-for="b in bars" :key="b.cat.id" class="flex flex-col gap-[7px]">
        <div class="flex items-center gap-2.5">
          <span class="shrink-0 text-accent">
            <CategoryIcon :cat="b.cat" :size="17" />
          </span>
          <span class="flex-1 text-[13.5px] font-semibold text-fg">{{ b.cat.name }}</span>
          <span class="shrink-0 text-[12px] font-medium text-muted">{{ b.pct }}</span>
          <span class="min-w-[68px] shrink-0 text-right font-display text-[15px] font-bold text-fg">
            {{ formatMoney(b.cents) }}
          </span>
        </div>
        <div class="h-2.5 overflow-hidden rounded-full bg-track">
          <div class="h-2.5 rounded-full bg-accent" :style="{ width: b.width }" />
        </div>
      </div>
    </section>

    <section class="flex flex-col gap-3.5 rounded-[20px] border-[1.5px] border-line bg-surface p-[18px]">
      <h2 class="m-0 text-[10.5px] font-bold tracking-[2px] text-label">ÚLTIMOS 6 MESES</h2>
      <div class="flex h-[142px] items-end gap-2.5">
        <div
          v-for="m in months"
          :key="m.key"
          class="flex h-full flex-1 flex-col items-center justify-end gap-[7px]"
        >
          <span class="min-h-[13px] text-[10.5px] font-bold text-fg">{{ m.value }}</span>
          <div
            class="w-full rounded-t-[8px] rounded-b-[3px]"
            :class="m.current ? 'bg-accent' : 'bg-accent-soft'"
            :style="{ height: m.height }"
          />
          <span
            class="text-[10.5px] font-bold uppercase tracking-[0.5px]"
            :class="m.current ? 'text-fg' : 'text-muted'"
          >
            {{ m.label }}
          </span>
        </div>
      </div>
    </section>
  </div>
</template>
