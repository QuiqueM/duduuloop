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
  <section
    class="sticker-lg relative mx-5 mt-1.5 shrink-0 overflow-hidden rounded-[26px] bg-neon px-5 py-[17px]"
  >
    <svg
      class="absolute -right-7 -top-6 opacity-[0.13]"
      width="120"
      height="120"
      viewBox="0 0 24 24"
      fill="#000"
      aria-hidden="true"
    >
      <path d="M12 20.6S3.4 15.2 3.4 9.4A4.9 4.9 0 0 1 12 6.2a4.9 4.9 0 0 1 8.6 3.2c0 5.8-8.6 11.2-8.6 11.2z" />
    </svg>
    <p class="relative m-0 text-[10.5px] font-extrabold tracking-[1.7px] text-[#2B0611]">
      {{ label ?? 'TOTAL DEL PERIODO' }}
    </p>
    <p class="text-sticker-lg relative m-0 mt-[5px] font-display text-[44px] leading-[1.16] text-white">
      {{ formatMoney(total) }}
    </p>
    <p class="relative m-0 mt-[3px] text-[12.5px] font-bold text-[#3D0A1B]">{{ footer }}</p>
  </section>
</template>
