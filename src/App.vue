<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { isSignedIn } from '@/composables/useSession'

const router = useRouter()

// El guard del router solo corre al navegar. Si la sesion se cae estando
// parados en una pantalla (cerrar sesion, token vencido, revocado desde otro
// telefono), hay que sacar de ahi al usuario a mano.
watch(isSignedIn, (activa) => {
  if (!activa) void router.replace({ name: 'login' })
})
</script>

<template>
  <div
    class="mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-ink"
    style="padding-top: calc(env(safe-area-inset-top, 0px) + 8px)"
  >
    <RouterView />
  </div>
</template>
