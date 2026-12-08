<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps<{ to?: string; disabled?: boolean }>()

const tag = computed(() => (props.to ? RouterLink : 'button'))
const attrs = computed(() =>
  props.to ? { to: props.to } : { type: 'button' as const, disabled: props.disabled },
)
</script>

<template>
  <component
    :is="tag"
    v-bind="attrs"
    class="sticker flex h-[58px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-accent text-on-accent transition-opacity"
    :class="disabled ? 'opacity-45' : ''"
  >
    <slot />
  </component>
</template>
