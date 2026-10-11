<template>
  <ul class="movies__category-list flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 w-full md:max-w-[200px] flex-shrink-0">
    <li
      v-for="(genre, index) in genreData"
      :key="index"
      class="movies__category-item whitespace-nowrap text-sm font-semibold py-2.5 px-4 rounded-xl cursor-pointer transition-all duration-200 border"
      :class="currentGenre === index
        ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/25 scale-[1.02]'
        : 'bg-white/[0.03] text-slate-300 hover:text-white hover:bg-white/[0.08] border-white/[0.06]'"
      @click="changeGenre(index)"
    >
      {{ genre.name }}
    </li>
  </ul>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  genreData: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['change-genre'])

const currentGenre = ref(0)

const changeGenre = (index) => {
  currentGenre.value = index
  emit('change-genre', index)
}
</script>

<style scoped></style>

