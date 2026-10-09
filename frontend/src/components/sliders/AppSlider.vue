<template>
  <section class="app__content my-12 group/appslider">
    <div
      v-if="title"
      class="app__content-top flex items-center justify-between mb-6"
    >
      <div class="flex items-center gap-3">
        <div class="w-1.5 h-7 rounded-full bg-gradient-to-b from-indigo-500 to-amber-400" />
        <h3 class="app__content-title text-2xl sm:text-3xl font-contrast font-bold text-white tracking-wide">
          {{ translatedTitle }}
        </h3>
      </div>

      <!-- Navigation buttons in header for clean UX -->
      <div class="hidden sm:flex items-center gap-2">
        <div :class="`slider-prev-${sliderId}`">
          <button-prev />
        </div>
        <div :class="`slider-next-${sliderId}`">
          <button-next />
        </div>
      </div>
    </div>

    <div class="relative">
      <swiper
        :modules="modules"
        :slides-per-view="getSlidesPerView"
        :space-between="24"
        :loop="false"
        :navigation="{
          nextEl: `.slider-next-${sliderId}`,
          prevEl: `.slider-prev-${sliderId}`,
        }"
        :scrollbar="{ draggable: true }"
        class="app__slider-inner py-4 -my-4"
      >
        <swiper-slide
          v-for="(item, index) in filmsData"
          :key="item.id || index"
          class="flex justify-center"
        >
          <small-media-card
            class="my-2"
            :item="item"
            :is-favorite="isFavorite(item.id || item.movieId)"
          />
        </swiper-slide>
      </swiper>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import {
  Navigation,
  Scrollbar,
  Autoplay,
  A11y,
} from 'swiper/modules'
import 'swiper/css/navigation'
import 'swiper/css'

import buttonPrev from '@/components/UI/buttonPrev'
import buttonNext from '@/components/UI/buttonNext'
import SmallMediaCard from '@/components/cards/SmallMediaCard.vue'
import { useFavorites } from '@/composables/useFavorites'

const props = defineProps({
  filmsData: {
    type: Array,
    default: () => [],
  },
  title: {
    type: String,
    default: '',
  },
  paddingSlider: {
    type: Number,
    default: 0,
  },
})

// Unique ID for scoped navigation buttons per slider instance
const sliderId = Math.random().toString(36).substring(2, 9)

const { isFavorite } = useFavorites()

const modules = [Navigation, Scrollbar, Autoplay, A11y]

const windowWidth = ref(window.innerWidth)

const updateWindowWidth = () => {
  windowWidth.value = window.innerWidth
}

onMounted(() => {
  window.addEventListener('resize', updateWindowWidth)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateWindowWidth)
})

const translatedTitle = computed(() => {
  const titles = {
    'The Most Trending Now': 'Найбільш популярне зараз',
    'Popular Films': 'Популярні фільми',
    'Popular TV series': 'Популярні телесеріали',
    'Upcoming': 'Очікувані новинки'
  }
  return titles[props.title] || props.title
})

const getSlidesPerView = computed(() => {
  const width = windowWidth.value - props.paddingSlider

  if (width >= 1380) return 5
  if (width >= 1100) return 4
  if (width >= 820) return 3
  if (width >= 560) return 2
  return 1
})
</script>

<style scoped></style>

