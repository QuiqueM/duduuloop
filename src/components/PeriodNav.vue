<script setup lang="ts">
defineProps<{ label: string; canNext: boolean }>()
defineEmits<{ prev: []; next: [] }>()
</script>

<template>
  <div class="flex shrink-0 items-center gap-2.5 px-5 pt-4">
    <button
      type="button"
      aria-label="Periodo anterior"
      class="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[14px] border-[2.5px] border-line-2 bg-[#1F1017]"
      @click="$emit('prev')"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD9E7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14.5 5.5 8 12l6.5 6.5" />
      </svg>
    </button>
    <p class="m-0 flex-1 text-center text-[14.5px] font-extrabold text-[#FFE4EE]">{{ label }}</p>
    <button
      type="button"
      aria-label="Periodo siguiente"
      :disabled="!canNext"
      class="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[14px] border-[2.5px] border-line-2 bg-[#1F1017]"
      :class="canNext ? '' : 'opacity-35'"
      @click="$emit('next')"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD9E7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9.5 5.5 16 12l-6.5 6.5" />
      </svg>
    </button>
  </div>
</template>
