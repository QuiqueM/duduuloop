<script setup lang="ts">
import BrandLogo from './BrandLogo.vue'
</script>

<template>
  <header class="flex h-[150px] shrink-0 flex-col items-center justify-end pb-4">
    <BrandLogo :size="40" tagline />
  </header>
</template>
