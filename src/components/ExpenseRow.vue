<script setup lang="ts">
import { computed } from 'vue'
import CategoryIcon from './CategoryIcon.vue'
import { categoryById } from '@/lib/categories'
import { formatMoney } from '@/lib/money'
import { shortDate } from '@/lib/periods'
import type { Expense } from '@/lib/types'

const props = defineProps<{ expense: Expense }>()

const cat = computed(() => categoryById(props.expense.category))
</script>

<template>
  <article class="flex items-center gap-3 rounded-[19px] border-2 border-line bg-surface px-3.5 py-3">
    <div
      class="flex size-[38px] shrink-0 items-center justify-center rounded-[13px] border-2 border-[#3A2029] bg-surface-2 text-neon"
    >
      <CategoryIcon :cat="cat" />
    </div>
    <div class="flex min-w-0 flex-1 flex-col gap-[3px]">
      <p class="m-0 truncate text-[14.5px] font-bold text-paper">
        {{ expense.note || cat.name }}
      </p>
      <p class="m-0 text-[11.5px] font-semibold text-muted">
        {{ cat.name }} · {{ shortDate(expense.spent_on) }}
      </p>
    </div>
    <p class="m-0 shrink-0 text-[15px] font-extrabold text-white">
      {{ formatMoney(expense.amount_cents) }}
    </p>
  </article>
</template>
