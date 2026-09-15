<script setup lang="ts">
import logo from '@/assets/logo-tatuaje.jpg'
</script>

<template>
  <header class="relative h-[176px] shrink-0 overflow-hidden">
    <!-- Copia difuminada: hace el resplandor rosa detras del logo. -->
    <img
      :src="logo"
      alt=""
      aria-hidden="true"
      class="absolute -top-6 left-1/2 h-[244px] w-[244px] -translate-x-1/2 opacity-60 blur-[38px] saturate-150"
    />
    <img
      :src="logo"
      alt="Du Duu Loop"
      class="logo-mask absolute left-1/2 top-[10px] h-[132px] w-[132px] -translate-x-1/2"
    />
    <div
      class="pointer-events-none absolute inset-x-0 bottom-0 h-[82px] bg-gradient-to-b from-transparent via-ink/80 to-ink"
    />
    <p
      class="absolute inset-x-0 bottom-3 m-0 text-center text-[10px] font-extrabold tracking-[2.4px] text-muted-2"
    >
      CONTROL DE GASTOS
    </p>
  </header>
</template>
