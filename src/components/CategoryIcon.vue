<script setup lang="ts">
import type { Category } from '@/lib/categories'

defineProps<{ cat: Category; size?: number }>()
</script>

<template>
  <svg
    :width="size ?? 20"
    :height="size ?? 20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="cat.d1" />
    <path :d="cat.d2" />
  </svg>
</template>
