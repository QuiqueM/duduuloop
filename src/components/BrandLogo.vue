<script setup lang="ts">
import { computed } from 'vue'

/**
 * Wordmark de bendita gula: la aureola amarilla encima de "bendita" (tinta) y
 * "gula." (rojo). Todo escala con `size`, el tamano de letra en px; las
 * proporciones son las del logo original (132px de letra, aureola de 96px).
 */
const props = withDefaults(defineProps<{ size?: number; tagline?: boolean; as?: string }>(), {
  size: 40,
  tagline: false,
  as: 'div',
})

const k = computed(() => props.size / 132)
const halo = computed(() => ({
  width: `${Math.round(96 * k.value * 1.05)}px`,
  height: `${Math.round(34 * k.value * 1.05)}px`,
  marginLeft: `${Math.max(1, Math.round(4 * k.value))}px`,
  marginBottom: `${-Math.round(6 * k.value)}px`,
}))
const word = computed(() => ({
  fontSize: `${props.size}px`,
  letterSpacing: `${-(props.size * 0.045).toFixed(2)}px`,
}))
const tag = computed(() => ({
  fontSize: `${Math.max(10, Math.round(props.size * 0.15))}px`,
  letterSpacing: `${Math.max(2.4, +(props.size * 0.046).toFixed(1))}px`,
  marginTop: `${Math.round(props.size * 0.22)}px`,
}))
</script>

<template>
  <div class="flex flex-col items-center">
    <component :is="as" class="m-0 flex flex-col items-start font-display font-extrabold leading-[0.92]">
      <svg :style="halo" viewBox="0 0 96 34" aria-hidden="true">
        <ellipse cx="48" cy="17" rx="42" ry="11" fill="none" stroke="var(--color-halo)" stroke-width="7.5" />
      </svg>
      <span class="text-fg" :style="word">bendita</span>
      <span class="text-accent" :style="word">gula.</span>
    </component>
    <p v-if="tagline" class="m-0 font-bold text-label" :style="tag">CONTROL DE GASTOS</p>
  </div>
</template>
