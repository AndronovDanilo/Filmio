<template>
  <section class="category__inner my-16">
    <div class="category__top flex items-center gap-3 mb-8">
      <div class="w-1.5 h-7 rounded-full bg-gradient-to-b from-indigo-500 to-amber-400" />
      <h3 class="category__top-title text-2xl sm:text-3xl font-contrast font-bold text-white tracking-wide">
        Пошук за жанрами та категоріями
      </h3>
    </div>

    <div class="category__content flex flex-col md:flex-row gap-8 items-start">
      <movies-category-list
        :genre-data="genreListsData"
        @change-genre="changeGenre"
      />

      <div class="category__content-box flex-1 min-w-0 w-full bg-white/[0.02] border border-white/[0.06] rounded-3xl p-6 sm:p-8">
        <div class="flex items-center justify-between gap-4 mb-3">
          <h4 class="category__content-title font-contrast text-xl sm:text-2xl text-white font-semibold">
            Жанр: <span class="text-indigo-400">{{ titleFilms }}</span>
          </h4>
        </div>
        
        <p class="category__content-desc text-sm text-slate-400 leading-relaxed mb-6 max-w-2xl">
          {{ genreFilmsDesc }}
        </p>

        <app-slider
          :title="null"
          :films-data="genreFilmsData"
          :padding-slider="260"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getGenreMovies, getDiscoverMovies } from '@/services/movieService'
import MoviesCategoryList from '../movie/MoviesCategoryList.vue'
import AppSlider from '../sliders/AppSlider.vue'
import genreDescriptions from '@/constants/genreDescriptions'

const genreListsData = ref([])
const genreFilmsData = ref([])
const currentGenre = ref(0)
const filtersDiscover = ref({})

const titleFilms = computed(() => {
  return genreListsData.value[currentGenre.value]?.name || 'Усі'
})

const genreFilmsDesc = computed(() => {
  return genreDescriptions[titleFilms.value] || 'Добірка найкращих фільмів у цій категорії для приємного перегляду.'
})

const fetchMovies = async (fetchFunction, targetRef, limit = 10, applyFilter = true, dataFilter = {}) => {
  try {
    let response = await fetchFunction(dataFilter)
    response = Array.isArray(response?.response) ? response.response : response

    if (!Array.isArray(response)) throw new Error(`Invalid response`)

    targetRef.value = applyFilter
      ? response.filter(
          ({ backdrop_path, original_title, overview, release_date }) =>
            backdrop_path && original_title && overview && release_date
        ).slice(0, limit)
      : response.slice(0, limit)
  } catch (error) {
    // Error handled silently
  }
}

const changeGenre = async (index) => {
  currentGenre.value = index
  filtersDiscover.value = { with_genres: genreListsData.value[index].id }
  await fetchMovies(getDiscoverMovies, genreFilmsData, 10, false, filtersDiscover.value)
}

onMounted(async () => {
  await fetchMovies(getGenreMovies, genreListsData, 7, false)
  await fetchMovies(getDiscoverMovies, genreFilmsData, 10, false, filtersDiscover.value)
})
</script>

<style scoped></style>