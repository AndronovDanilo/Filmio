<template>
  <div class="relative group/slider my-6">
    <swiper
      :modules="modules"
      :slides-per-view="getSlidesPerView"
      :space-between="24"
      :loop="false"
      :navigation="{ nextEl: '.release-next-btn', prevEl: '.release-prev-btn' }"
      :pagination="false"
      :scrollbar="{ draggable: true }"
      :autoplay="{ delay: 4500, disableOnInteraction: false }"
      class="release__slider-inner rounded-3xl"
    >
      <swiper-slide
        v-for="(item, index) in filmsData"
        :key="item.id || index"
      >
        <large-media-card 
          :item="item" 
          :is-favorite="isFavorite(item.id || item.movieId)"
        />
      </swiper-slide>
    </swiper>

    <!-- Navigation Buttons positioned elegantly -->
    <div class="release-prev-btn absolute left-4 top-1/2 -translate-y-1/2 z-30 opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200">
      <button-prev />
    </div>
    <div class="release-next-btn absolute right-4 top-1/2 -translate-y-1/2 z-30 opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200">
      <button-next />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation, Scrollbar, Autoplay, A11y } from 'swiper/modules'
import 'swiper/css/navigation'
import 'swiper/css'

import LargeMediaCard from '../cards/LargeMediaCard.vue'
import buttonPrev from '@/components/UI/buttonPrev'
import buttonNext from '@/components/UI/buttonNext'
import { useFavorites } from '@/composables/useFavorites'

defineProps({
  filmsData: {
    type: Array,
    default: () => [],
  },
})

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

const getSlidesPerView = computed(() => {
  return windowWidth.value > 1024 ? 2 : 1
})
</script>

<style scoped></style>

