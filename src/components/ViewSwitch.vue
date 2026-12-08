<script setup lang="ts">
import type { PanelView } from '@/lib/types'

defineProps<{ modelValue: PanelView }>()
defineEmits<{ 'update:modelValue': [PanelView] }>()

const OPTIONS: { id: PanelView; label: string; d: string }[] = [
  { id: 'lista', label: 'Ver lista', d: 'M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01' },
  { id: 'graficas', label: 'Ver gráficas', d: 'M5 20V10M12 20V4M19 20v-6' },
]
</script>

<template>
  <div
    class="flex items-center gap-1 rounded-full border-[1.5px] border-line-2 bg-surface p-1"
    role="group"
    aria-label="Cambiar vista"
  >
    <button
      v-for="o in OPTIONS"
      :key="o.id"
      type="button"
      :title="o.label"
      :aria-label="o.label"
      :aria-pressed="modelValue === o.id"
      class="flex h-9 w-12 cursor-pointer items-center justify-center rounded-full border-[1.5px]"
      :class="modelValue === o.id ? 'border-fg bg-accent text-on-accent' : 'border-transparent text-muted'"
      @click="$emit('update:modelValue', o.id)"
    >
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path :d="o.d" />
      </svg>
    </button>
  </div>
</template>
