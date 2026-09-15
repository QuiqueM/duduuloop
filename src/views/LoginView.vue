<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import StickerButton from '@/components/StickerButton.vue'
import { useSession } from '@/composables/useSession'
import { isConfigured } from '@/lib/supabase'
import logo from '@/assets/logo-tatuaje.jpg'

const router = useRouter()
const { signIn } = useSession()

const email = ref('')
const password = ref('')
const errorMsg = ref<string | null>(null)
const busy = ref(false)

async function entrar() {
  if (busy.value) return
  busy.value = true
  errorMsg.value = await signIn(email.value, password.value)
  busy.value = false
  if (!errorMsg.value) await router.replace('/')
}
</script>

<template>
  <main class="flex h-full flex-col overflow-y-auto px-6">
    <!-- my-auto centra el bloque a lo alto y deja scroll si la pantalla es corta. -->
    <div class="my-auto w-full py-8">
      <div class="relative mx-auto h-[150px] w-full max-w-[260px]">
        <img :src="logo" alt="" aria-hidden="true" class="absolute left-1/2 top-0 h-[210px] w-[210px] -translate-x-1/2 opacity-55 blur-[36px] saturate-150" />
        <img :src="logo" alt="Du Duu Loop" class="logo-mask absolute left-1/2 top-0 h-[150px] w-[150px] -translate-x-1/2" />
      </div>

    <h1 class="text-sticker relative m-0 mt-2 text-center font-display text-[26px] text-white">Du Duu Loop</h1>
    <p class="relative m-0 mt-1.5 text-center text-[10px] font-extrabold tracking-[2.2px] text-muted-2">
      CONTROL DE GASTOS
    </p>

    <form class="relative mt-9 flex flex-col gap-4" @submit.prevent="entrar">
      <div class="flex flex-col gap-2.5">
        <label for="email" class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">CORREO</label>
        <input
          id="email"
          v-model="email"
          type="email"
          autocomplete="email"
          required
          class="h-[52px] rounded-[18px] border-[2.5px] border-line-2 bg-surface px-4 text-[14.5px] font-bold text-paper outline-none focus:border-neon"
        />
      </div>

      <div class="flex flex-col gap-2.5">
        <label for="password" class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">CONTRASEÑA</label>
        <input
          id="password"
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          class="h-[52px] rounded-[18px] border-[2.5px] border-line-2 bg-surface px-4 text-[14.5px] font-bold text-paper outline-none focus:border-neon"
        />
      </div>

      <p v-if="errorMsg" class="m-0 text-[12.5px] font-bold text-[#FFC9DC]">{{ errorMsg }}</p>

      <p v-if="!isConfigured" class="m-0 rounded-[15px] border-2 border-line-2 bg-surface px-4 py-3 text-[12.5px] font-bold text-[#FFC9DC]">
        Faltan las credenciales de Supabase. Copia <code>.env.example</code> como
        <code>.env.local</code> y pon la URL y la anon key de tu proyecto.
      </p>

      <StickerButton class="mt-2" :disabled="busy" @click="entrar">
        <span class="text-sticker font-display text-[19px] text-white">
          {{ busy ? 'Entrando…' : 'Entrar' }}
        </span>
      </StickerButton>
    </form>
    </div>
  </main>
</template>
