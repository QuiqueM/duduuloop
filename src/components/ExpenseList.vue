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
  <div class="flex flex-col gap-2.5">
    <div v-if="items.length === 0" class="flex flex-col items-center gap-2.5 px-5 py-11">
      <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#4A2A36" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 20.6S3.4 15.2 3.4 9.4A4.9 4.9 0 0 1 12 6.2a4.9 4.9 0 0 1 8.6 3.2c0 5.8-8.6 11.2-8.6 11.2z" />
      </svg>
      <p class="m-0 text-[15px] font-extrabold text-[#B8909F]">Sin gastos en este periodo</p>
      <p class="m-0 max-w-[220px] text-center text-[12.5px] font-semibold text-[#7A5A68] text-pretty">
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
