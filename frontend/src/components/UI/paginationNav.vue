<template>
  <nav
    class="pagination-nav__box flex items-center gap-1.5 sm:gap-2 select-none"
    aria-label="Навігація сторінками каталогу"
  >
    <!-- First Page -->
    <button
      type="button"
      class="pagination-nav__btn rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex justify-center items-center bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none border border-white/[0.08] text-slate-300 hover:text-white transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      :disabled="currentPage === 1"
      aria-label="Перша сторінка"
      @click="$emit('on-change-page', 1)"
    >
      <svg
        class="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="11 17 6 12 11 7" />
        <polyline points="18 17 13 12 18 7" />
      </svg>
    </button>

    <!-- Prev Page -->
    <button
      type="button"
      class="pagination-nav__btn rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex justify-center items-center bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none border border-white/[0.08] text-slate-300 hover:text-white transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      :disabled="currentPage === 1"
      aria-label="Попередня сторінка"
      @click="$emit('on-change-page', currentPage - 1)"
    >
      <svg
        class="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="15 18 9 12 15 6" />
      </svg>
    </button>

    <!-- Page numbers -->
    <ul class="pagination-nav__list flex items-center gap-1.5 sm:gap-2">
      <li
        v-if="currentPage >= 5"
        class="flex items-center gap-1.5 sm:gap-2"
      >
        <button
          type="button"
          class="pagination-nav__btn rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex justify-center items-center bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white text-sm font-semibold transition-all duration-150"
          @click="$emit('on-change-page', 1)"
        >
          1
        </button>
        <span class="w-6 text-center text-slate-400 text-xs">•••</span>
      </li>

      <li
        v-for="(item, index) in calcPaginationList"
        :key="index"
        class="pagination-nav__item"
      >
        <button
          type="button"
          :class="currentPage === item ? '!bg-indigo-600 !text-white !border-indigo-500 shadow-lg shadow-indigo-600/30' : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-slate-300 hover:text-white'"
          class="pagination-nav__btn rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex justify-center items-center border text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          :aria-current="currentPage === item ? 'page' : undefined"
          @click="$emit('on-change-page', item)"
        >
          {{ item }}
        </button>
      </li>

      <li
        v-if="totalPages - currentPage > 3"
        class="flex items-center gap-1.5 sm:gap-2"
      >
        <span class="w-6 text-center text-slate-400 text-xs">•••</span>
        <button
          type="button"
          class="pagination-nav__btn rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex justify-center items-center bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white text-sm font-semibold transition-all duration-150"
          @click="$emit('on-change-page', totalPages)"
        >
          {{ totalPages }}
        </button>
      </li>
    </ul>

    <!-- Next Page -->
    <button
      type="button"
      class="pagination-nav__btn rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex justify-center items-center bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none border border-white/[0.08] text-slate-300 hover:text-white transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      :disabled="currentPage === totalPages"
      aria-label="Наступна сторінка"
      @click="$emit('on-change-page', currentPage + 1)"
    >
      <svg
        class="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </button>

    <!-- Last Page -->
    <button
      type="button"
      class="pagination-nav__btn rounded-xl w-9 h-9 sm:w-10 sm:h-10 flex justify-center items-center bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none border border-white/[0.08] text-slate-300 hover:text-white transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      :disabled="currentPage === totalPages"
      aria-label="Остання сторінка"
      @click="$emit('on-change-page', totalPages)"
    >
      <svg
        class="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="13 17 18 12 13 7" />
        <polyline points="6 17 11 12 6 7" />
      </svg>
    </button>
  </nav>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  totalPages: {
    type: Number,
    default: 1,
  },
  currentPage: {
    type: Number,
    default: 1,
  },
})

defineEmits(['on-change-page'])

const calcPaginationList = computed(() => {
  let start = 1
  let length = 5

  if (props.currentPage < 5) {
    start = 1
  } else if (props.totalPages - props.currentPage <= 3) {
    start = props.totalPages - 4
  } else {
    start = props.currentPage - 1
    length = 3
  }

  start = Math.max(start, 1)

  return Array.from({ length }, (_, i) => start + i).filter(
    (item) => item <= props.totalPages
  )
})
</script>

<style scoped></style>

