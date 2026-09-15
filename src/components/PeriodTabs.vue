<script setup lang="ts">
import { SCOPES, type Scope } from '@/lib/periods'

defineProps<{ modelValue: Scope }>()
defineEmits<{ 'update:modelValue': [Scope] }>()
</script>

<template>
  <nav class="flex shrink-0 gap-2 px-5 pt-[18px]" aria-label="Filtro de periodo">
    <button
      v-for="s in SCOPES"
      :key="s.id"
      type="button"
      :aria-pressed="modelValue === s.id"
      class="h-11 flex-1 cursor-pointer rounded-[15px] border-[2.5px] text-[13px] font-extrabold"
      :class="
        modelValue === s.id
          ? 'border-black bg-cream text-on-neon shadow-[3px_3px_0_var(--color-neon)]'
          : 'border-line-2 bg-transparent text-muted'
      "
      @click="$emit('update:modelValue', s.id)"
    >
      {{ s.label }}
    </button>
  </nav>
</template>
