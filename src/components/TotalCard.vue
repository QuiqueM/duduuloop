<script setup lang="ts">
import { computed } from 'vue'
import { formatMoney } from '@/lib/money'

const props = defineProps<{ total: number; count: number; label?: string; detail?: string }>()

const countText = computed(() => {
  if (props.count === 0) return 'Sin movimientos registrados'
  return props.count === 1 ? '1 gasto registrado' : `${props.count} gastos registrados`
})

const footer = computed(() => (props.detail ? `${countText.value} · ${props.detail}` : countText.value))
</script>

<template>
  <section class="relative mx-5 shrink-0 overflow-hidden rounded-[24px] bg-chip px-5 py-[18px]">
    <svg
      class="absolute -right-[34px] -top-3.5"
      width="150"
      height="54"
      viewBox="0 0 96 34"
      aria-hidden="true"
    >
      <ellipse cx="48" cy="17" rx="42" ry="11" fill="none" stroke="var(--color-halo)" stroke-width="5" />
    </svg>
    <p class="relative m-0 text-[10.5px] font-bold tracking-[2px] text-halo">
      {{ label ?? 'TOTAL DEL PERIODO' }}
    </p>
    <p class="relative m-0 mt-1.5 font-display text-[46px] font-extrabold leading-[1.08] tracking-[-1.5px] text-bg">
      {{ formatMoney(total) }}
    </p>
    <p class="relative m-0 mt-1 text-[12.5px] font-medium text-on-dark">{{ footer }}</p>
  </section>
</template>
