<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import CategoryIcon from '@/components/CategoryIcon.vue'
import StickerButton from '@/components/StickerButton.vue'
import { useExpenses } from '@/composables/useExpenses'
import { CATEGORIES, categoryName, type CategoryId } from '@/lib/categories'
import { formatMoney, toCents } from '@/lib/money'
import { DAY, prettyDate, toISODate, todayStamp } from '@/lib/periods'

const router = useRouter()
const { addExpense } = useExpenses()

const hoy = toISODate(todayStamp())
const ayer = toISODate(todayStamp() - DAY)

const monto = ref('')
const fecha = ref(hoy)
const categoria = ref<CategoryId>('merc')
const nota = ref('')

const saving = ref(false)
const saved = ref(false)
const errorMsg = ref<string | null>(null)
const online = ref(navigator.onLine)

const cents = computed(() => toCents(monto.value))
const puedeGuardar = computed(() => cents.value !== null && online.value && !saving.value)

const resumen = computed(() => {
  if (cents.value === null) return ''
  const partes = [formatMoney(cents.value), categoryName(categoria.value), prettyDate(fecha.value)]
  if (nota.value.trim()) partes.push(nota.value.trim())
  return partes.join(' · ')
})

async function guardar() {
  if (!puedeGuardar.value || cents.value === null) return
  saving.value = true
  errorMsg.value = await addExpense({
    spent_on: fecha.value,
    category: categoria.value,
    note: nota.value.trim(),
    amount_cents: cents.value,
  })
  saving.value = false
  if (!errorMsg.value) saved.value = true
}

function otro() {
  monto.value = ''
  nota.value = ''
  fecha.value = hoy
  categoria.value = 'merc'
  saved.value = false
}

function syncOnline() {
  online.value = navigator.onLine
}

onMounted(() => {
  window.addEventListener('online', syncOnline)
  window.addEventListener('offline', syncOnline)
})

onUnmounted(() => {
  window.removeEventListener('online', syncOnline)
  window.removeEventListener('offline', syncOnline)
})
</script>

<template>
  <main class="relative flex h-full flex-col overflow-hidden">
    <header class="flex shrink-0 items-center gap-3 px-5 pt-5">
      <button
        type="button"
        aria-label="Regresar"
        class="flex size-[42px] shrink-0 cursor-pointer items-center justify-center rounded-[15px] border-[2.5px] border-line-2 bg-[#1F1017]"
        @click="router.back()"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD9E7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
      </button>
      <h1 class="text-sticker m-0 font-display text-[24px] leading-none text-white">Nuevo gasto</h1>
    </header>

    <div class="no-scrollbar flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto px-5 pt-6">
      <p
        v-if="!online"
        class="m-0 rounded-[15px] border-2 border-line-2 bg-surface px-4 py-3 text-[13px] font-bold text-[#FFC9DC]"
      >
        Sin conexión — podrás guardar cuando vuelva la señal.
      </p>

      <div class="flex flex-col gap-2.5">
        <label for="monto" class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">MONTO</label>
        <div
          class="flex items-center gap-2 rounded-[22px] border-[2.5px] border-neon bg-surface px-[18px] pb-4 pt-3.5 shadow-[4px_4px_0_#000]"
        >
          <span class="font-display text-[34px] leading-none text-neon">$</span>
          <input
            id="monto"
            v-model="monto"
            type="text"
            inputmode="decimal"
            placeholder="0"
            class="min-w-0 flex-1 border-none bg-transparent p-0 font-display text-[40px] leading-[1.1] text-white outline-none"
          />
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <span class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">FECHA</span>
        <div class="flex items-center gap-2">
          <button
            v-for="q in [{ id: hoy, label: 'Hoy' }, { id: ayer, label: 'Ayer' }]"
            :key="q.id"
            type="button"
            class="h-11 shrink-0 cursor-pointer rounded-[15px] border-[2.5px] px-4 text-[13px] font-extrabold"
            :class="
              fecha === q.id
                ? 'border-black bg-cream text-on-neon shadow-[3px_3px_0_var(--color-neon)]'
                : 'border-line-2 bg-surface text-muted'
            "
            @click="fecha = q.id"
          >
            {{ q.label }}
          </button>
          <input
            v-model="fecha"
            type="date"
            :max="hoy"
            aria-label="Fecha del gasto"
            class="h-11 min-w-0 flex-1 rounded-[15px] border-[2.5px] border-line-2 bg-surface px-3 text-[13px] font-bold text-[#FFE4EE] outline-none"
          />
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <span class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">CATEGORÍA</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="c in CATEGORIES"
            :key="c.id"
            type="button"
            :aria-pressed="categoria === c.id"
            class="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[15px] border-[2.5px] px-3.5 text-[13px] font-extrabold"
            :class="
              categoria === c.id
                ? 'border-black bg-neon text-on-neon shadow-[3px_3px_0_#000]'
                : 'border-line-2 bg-surface text-[#B8909F]'
            "
            @click="categoria = c.id"
          >
            <span :class="categoria === c.id ? 'text-on-neon' : 'text-neon'">
              <CategoryIcon :cat="c" :size="18" />
            </span>
            {{ c.name }}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2.5 pb-4">
        <label for="nota" class="text-[10px] font-extrabold tracking-[1.8px] text-muted-2">NOTA</label>
        <input
          id="nota"
          v-model="nota"
          type="text"
          placeholder="Ej. labiales Ruby Rose x12"
          maxlength="120"
          class="h-[52px] rounded-[18px] border-[2.5px] border-line-2 bg-surface px-4 text-[14.5px] font-bold text-paper outline-none"
        />
      </div>
    </div>

    <div class="pb-safe shrink-0 px-5 pt-[18px]">
      <p v-if="errorMsg" class="m-0 mb-2.5 text-[12.5px] font-bold text-[#FFC9DC]">{{ errorMsg }}</p>
      <StickerButton :disabled="!puedeGuardar" @click="guardar">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 12.5 10 18 19.5 6.5" />
        </svg>
        <span class="text-sticker font-display text-[19px] text-white">
          {{ saving ? 'Guardando…' : 'Guardar gasto' }}
        </span>
      </StickerButton>
    </div>

    <div
      v-if="saved"
      class="absolute inset-0 flex items-center justify-center bg-[#0A0408]/85 p-7"
    >
      <div
        class="flex w-full flex-col items-center gap-2.5 rounded-[28px] border-[3px] border-black bg-surface px-[22px] pb-[22px] pt-[26px] shadow-[7px_7px_0_var(--color-neon)]"
      >
        <svg width="56" height="56" viewBox="0 0 24 24" fill="var(--color-neon)" aria-hidden="true">
          <path d="M12 20.6S3.4 15.2 3.4 9.4A4.9 4.9 0 0 1 12 6.2a4.9 4.9 0 0 1 8.6 3.2c0 5.8-8.6 11.2-8.6 11.2z" />
        </svg>
        <p class="text-sticker m-0 text-center font-display text-[25px] text-white">Gasto guardado</p>
        <p class="m-0 text-center text-[14px] font-bold text-[#C79FB0] text-pretty">{{ resumen }}</p>
        <button
          type="button"
          class="text-sticker mt-2 h-[52px] w-full cursor-pointer rounded-[18px] border-[3px] border-black bg-neon font-display text-[17px] text-white"
          @click="otro"
        >
          Registrar otro
        </button>
        <button
          type="button"
          class="h-11 w-full cursor-pointer text-[13.5px] font-extrabold text-muted"
          @click="router.push('/')"
        >
          Ver mis gastos
        </button>
      </div>
    </div>
  </main>
</template>
