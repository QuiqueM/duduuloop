<script setup lang="ts">
import { SCOPES, type Scope } from '@/lib/periods'

defineProps<{ modelValue: Scope }>()
defineEmits<{ 'update:modelValue': [Scope] }>()
</script>

<template>
  <nav class="flex shrink-0 gap-1.5 px-5 pt-[18px]" aria-label="Filtro de periodo">
    <button
      v-for="s in SCOPES"
      :key="s.id"
      type="button"
      :aria-pressed="modelValue === s.id"
      class="h-11 flex-1 cursor-pointer rounded-full border-[1.5px] text-[13.5px] font-bold"
      :class="
        modelValue === s.id
          ? 'border-chip bg-chip text-on-accent shadow-[3px_3px_0_var(--color-accent)]'
          : 'border-line-2 bg-transparent text-muted'
      "
      @click="$emit('update:modelValue', s.id)"
    >
      {{ s.label }}
    </button>
  </nav>
</template>
