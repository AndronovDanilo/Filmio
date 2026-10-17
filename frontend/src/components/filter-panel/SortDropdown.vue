<template>
  <div class="sort-dropdown__inner rounded-2xl overflow-hidden bg-[#131B2E] border border-white/[0.08] shadow-md transition-all duration-200">
    <button
      type="button"
      class="sort-dropdown__btn px-5 py-4 flex items-center justify-between w-full text-left font-semibold text-white hover:bg-white/[0.02] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      :class="{ 'border-b border-white/[0.08]': isOpenFilter }"
      @click="isOpenFilter = !isOpenFilter"
    >
      <div class="flex items-center gap-2.5">
        <svg
          class="w-4 h-4 text-indigo-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <line
            x1="4"
            y1="6"
            x2="20"
            y2="6"
          />
          <line
            x1="4"
            y1="12"
            x2="14"
            y2="12"
          />
          <line
            x1="4"
            y1="18"
            x2="8"
            y2="18"
          />
        </svg>
        <span class="text-sm font-semibold">Сортування</span>
      </div>
      <svg
        class="w-4 h-4 text-slate-400 transition-transform duration-200"
        :class="{ 'rotate-180 text-indigo-400': isOpenFilter }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>

    <div
      v-show="isOpenFilter"
      class="sort-dropdown__filter p-4 bg-black/20"
    >
      <div class="relative">
        <select
          class="bg-[#0B0F19] text-slate-200 text-sm font-medium px-4 py-2.5 rounded-xl border border-white/[0.1] hover:border-indigo-500/40 focus:border-indigo-500 w-full appearance-none outline-none transition-colors cursor-pointer"
          :value="modelValue"
          @change="$emit('update:modelValue', $event.target.value)"
        >
          <option value="popularity.desc">
            За популярністю (спадання)
          </option>
          <option value="popularity.asc">
            За популярністю (зростання)
          </option>
          <option value="original_title.asc">
            За назвою (А-Я / A-Z)
          </option>
          <option value="original_title.desc">
            За назвою (Я-А / Z-A)
          </option>
          <option value="vote_average.desc">
            За рейтингом (найвищі)
          </option>
        </select>
        <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  modelValue: {
    type: String,
    default: "",
  },
})

defineEmits(['update:modelValue'])

const isOpenFilter = ref(true)
</script>

<style scoped></style>

