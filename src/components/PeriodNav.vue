<script setup lang="ts">
defineProps<{ label: string; canNext: boolean }>()
defineEmits<{ prev: []; next: [] }>()
</script>

<template>
  <div class="flex shrink-0 items-center gap-2.5 px-5 pt-3.5">
    <button
      type="button"
      aria-label="Periodo anterior"
      class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-2 bg-surface text-fg"
      @click="$emit('prev')"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14.5 5.5 8 12l6.5 6.5" />
      </svg>
    </button>
    <p class="m-0 flex-1 text-center font-display text-[17px] font-bold tracking-[-0.3px] text-fg">{{ label }}</p>
    <button
      type="button"
      aria-label="Periodo siguiente"
      :disabled="!canNext"
      class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-2 bg-surface text-fg"
      :class="canNext ? '' : 'opacity-35'"
      @click="$emit('next')"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9.5 5.5 16 12l-6.5 6.5" />
      </svg>
    </button>
  </div>
</template>
