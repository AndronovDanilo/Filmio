<template>
  <div class="home__view-inner min-h-screen bg-[#0B0F19] text-slate-100">
    <div class="home__view-wrapper pt-20 sm:pt-24">
      <div class="page__container">
        <!-- Hero Release Slider -->
        <release-slider :films-data="releaseFilmsData" />

        <!-- Trending Slider -->
        <app-slider 
          title="The Most Trending Now"
          :films-data="trendingFilmsData"
        />

        <!-- Popular Films Slider -->
        <app-slider
          title="Popular Films"
          :films-data="popularFilmsData"
        />

        <!-- Categories & Genres Section -->
        <movies-category />

        <!-- Popular TV Series Slider -->
        <app-slider
          title="Popular TV series"
          :films-data="popularSeriesData"
        />
      </div>

      <!-- Feature Cross-platform Section -->
      <watch-everywhere />

      <!-- Footer -->
      <div class="page__container">
        <home-footer />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { getUpcomingMovies, getPopularMovies, getPopularSeries, getTrendingMovies } from '@/services/movieService'
import ReleaseSlider from '@/components/sliders/ReleaseSlider.vue'
import MoviesCategory from '@/components/sections/MoviesCategory.vue'
import WatchEverywhere from '@/components/sections/WatchEverywhere.vue'
import HomeFooter from '@/components/sections/HomeFooter.vue'
import AppSlider from '@/components/sliders/AppSlider.vue'

const releaseFilmsData = ref([])
const trendingFilmsData = ref([])
const popularFilmsData = ref([])
const popularSeriesData = ref([])

const fetchAPI = async (fetchFunction, targetData, limit, applyFilter = true) => {
  try {
    const response = await fetchFunction()
    if (!Array.isArray(response)) throw new Error(`Invalid response`)
    targetData.value = applyFilter
      ? response.filter(({ backdrop_path, original_title, original_name, overview }) =>
          backdrop_path && (original_title || original_name) && overview).slice(0, limit)
      : response.slice(0, limit)
  } catch (error) {
    // Error handled silently
  }
}

fetchAPI(getUpcomingMovies, releaseFilmsData, 10)
fetchAPI(getTrendingMovies, trendingFilmsData, 15)
fetchAPI(getPopularMovies, popularFilmsData, 15)
fetchAPI(getPopularSeries, popularSeriesData, 15)
</script>

<style scoped>
</style>