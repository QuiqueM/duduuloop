<script setup lang="ts">
import { ref, watch } from 'vue'
import ExpenseRow from './ExpenseRow.vue'
import type { Expense } from '@/lib/types'

const props = defineProps<{ items: Expense[] }>()
const emit = defineEmits<{ delete: [Expense] }>()

/** Solo una fila abierta a la vez. */
const openId = ref<string | null>(null)

// Al cambiar de periodo o de vista, ninguna fila debe quedar abierta.
watch(
  () => props.items,
  () => {
    openId.value = null
  },
)
</script>

<template>
  <div class="flex flex-col gap-2">
    <div v-if="items.length === 0" class="flex flex-col items-center gap-2.5 px-5 py-11">
      <svg width="64" height="23" viewBox="0 0 96 34" aria-hidden="true">
        <ellipse cx="48" cy="17" rx="42" ry="11" fill="none" stroke="var(--color-halo)" stroke-width="7" />
      </svg>
      <p class="m-0 font-display text-[18px] font-extrabold text-fg">Sin gastos en este periodo</p>
      <p class="m-0 max-w-[230px] text-center text-[13px] font-medium text-muted text-pretty">
        Cambia el filtro o registra el primero con el botón de abajo.
      </p>
    </div>

    <ExpenseRow
      v-for="e in items"
      :key="e.id"
      :expense="e"
      :open="openId === e.id"
      @open="openId = e.id"
      @close="openId = null"
      @delete="emit('delete', e)"
    />
  </div>
</template>
