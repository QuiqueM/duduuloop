<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BrandLogo from '@/components/BrandLogo.vue'
import StickerButton from '@/components/StickerButton.vue'
import { useSession } from '@/composables/useSession'
import { isConfigured } from '@/lib/supabase'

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
      <BrandLogo :size="74" tagline as="h1" />

      <form class="mt-11 flex flex-col gap-4" @submit.prevent="entrar">
        <div class="flex flex-col gap-[9px]">
          <label for="email" class="text-[10.5px] font-bold tracking-[2px] text-label">CORREO</label>
          <input
            id="email"
            v-model="email"
            type="email"
            autocomplete="email"
            required
            class="h-[52px] rounded-[16px] border-[1.5px] border-line-2 bg-surface px-4 text-[15px] font-medium text-fg outline-none focus:border-fg"
          />
        </div>

        <div class="flex flex-col gap-[9px]">
          <label for="password" class="text-[10.5px] font-bold tracking-[2px] text-label">CONTRASEÑA</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            required
            class="h-[52px] rounded-[16px] border-[1.5px] border-line-2 bg-surface px-4 text-[15px] font-medium text-fg outline-none focus:border-fg"
          />
        </div>

        <p v-if="errorMsg" class="m-0 text-[12.5px] font-bold text-danger">{{ errorMsg }}</p>

        <p v-if="!isConfigured" class="m-0 rounded-[15px] border-[1.5px] border-line-2 bg-surface px-4 py-3 text-[12.5px] font-bold text-danger">
          Faltan las credenciales de Supabase. Copia <code>.env.example</code> como
          <code>.env.local</code> y pon la URL y la anon key de tu proyecto.
        </p>

        <StickerButton class="mt-2.5" :disabled="busy" @click="entrar">
          <span class="font-display text-[19px] font-extrabold tracking-[-0.3px]">
            {{ busy ? 'Entrando…' : 'Entrar' }}
          </span>
        </StickerButton>
      </form>
    </div>
  </main>
</template>
