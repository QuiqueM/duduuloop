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
        class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-2 bg-surface text-fg"
        @click="router.back()"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
      </button>
      <h1 class="m-0 font-display text-[28px] font-extrabold leading-none tracking-[-1px] text-fg">Nuevo gasto</h1>
    </header>

    <div class="no-scrollbar flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto px-5 pt-6">
      <p
        v-if="!online"
        class="m-0 rounded-[15px] border-[1.5px] border-line-2 bg-surface px-4 py-3 text-[13px] font-bold text-danger"
      >
        Sin conexión — podrás guardar cuando vuelva la señal.
      </p>

      <div class="flex flex-col gap-[9px]">
        <label for="monto" class="text-[10.5px] font-bold tracking-[2px] text-label">MONTO</label>
        <div
          class="flex items-center gap-2 rounded-[22px] border-2 border-accent bg-surface px-[18px] pb-4 pt-3.5"
        >
          <span class="font-display text-[36px] font-extrabold leading-none text-accent">$</span>
          <input
            id="monto"
            v-model="monto"
            type="text"
            inputmode="decimal"
            placeholder="0"
            class="min-w-0 flex-1 border-none bg-transparent p-0 font-display text-[42px] font-extrabold leading-[1.1] tracking-[-1.5px] text-fg outline-none"
          />
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <span class="text-[10.5px] font-bold tracking-[2px] text-label">FECHA</span>
        <div class="flex items-center gap-2">
          <button
            v-for="q in [{ id: hoy, label: 'Hoy' }, { id: ayer, label: 'Ayer' }]"
            :key="q.id"
            type="button"
            class="h-11 shrink-0 cursor-pointer rounded-full border-[1.5px] px-[18px] text-[13.5px] font-bold"
            :class="
              fecha === q.id
                ? 'border-chip bg-chip text-on-accent shadow-[3px_3px_0_var(--color-accent)]'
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
            class="h-11 min-w-0 flex-1 rounded-[14px] border-[1.5px] border-line-2 bg-surface px-3 text-[13.5px] font-semibold text-fg outline-none"
          />
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <span class="text-[10.5px] font-bold tracking-[2px] text-label">CATEGORÍA</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="c in CATEGORIES"
            :key="c.id"
            type="button"
            :aria-pressed="categoria === c.id"
            class="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border-[1.5px] pl-[13px] pr-4 text-[13.5px] font-bold"
            :class="
              categoria === c.id
                ? 'border-fg bg-accent text-on-accent shadow-[3px_3px_0_var(--color-fg)]'
                : 'border-line-2 bg-surface text-fg-2'
            "
            @click="categoria = c.id"
          >
            <span :class="categoria === c.id ? 'text-on-accent' : 'text-accent'">
              <CategoryIcon :cat="c" :size="18" />
            </span>
            {{ c.name }}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2.5 pb-4">
        <label for="nota" class="text-[10.5px] font-bold tracking-[2px] text-label">NOTA</label>
        <input
          id="nota"
          v-model="nota"
          type="text"
          placeholder="Ej. harina y mantequilla para la semana"
          maxlength="120"
          class="h-[52px] rounded-[16px] border-[1.5px] border-line-2 bg-surface px-4 text-[15px] font-medium text-fg outline-none focus:border-fg"
        />
      </div>
    </div>

    <div class="pb-safe shrink-0 px-5 pt-[18px]">
      <p v-if="errorMsg" class="m-0 mb-2.5 text-[12.5px] font-bold text-danger">{{ errorMsg }}</p>
      <StickerButton :disabled="!puedeGuardar" @click="guardar">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 12.5 10 18 19.5 6.5" />
        </svg>
        <span class="font-display text-[19px] font-extrabold tracking-[-0.3px]">
          {{ saving ? 'Guardando…' : 'Guardar gasto' }}
        </span>
      </StickerButton>
    </div>

    <div
      v-if="saved"
      class="fixed inset-0 z-50 flex items-center justify-center bg-fg/55 p-7"
    >
      <div
        class="flex w-full flex-col items-center gap-2.5 rounded-[28px] border-2 border-fg bg-bg px-[22px] pb-4 pt-7 shadow-[5px_6px_0_var(--color-fg)]"
      >
        <svg width="76" height="27" viewBox="0 0 96 34" aria-hidden="true">
          <ellipse cx="48" cy="17" rx="42" ry="11" fill="none" stroke="var(--color-halo)" stroke-width="7" />
        </svg>
        <p class="m-0 text-center font-display text-[28px] font-extrabold tracking-[-1px] text-fg">Gasto guardado</p>
        <p class="m-0 text-center text-[14px] font-medium text-fg-2 text-pretty">{{ resumen }}</p>
        <button
          type="button"
          class="mt-2 h-[52px] w-full cursor-pointer rounded-full border-2 border-fg bg-accent font-display text-[17px] font-extrabold text-on-accent"
          @click="otro"
        >
          Registrar otro
        </button>
        <button
          type="button"
          class="h-11 w-full cursor-pointer text-[14px] font-bold text-fg-2"
          @click="router.push('/')"
        >
          Ver mis gastos
        </button>
      </div>
    </div>
  </main>
</template>
