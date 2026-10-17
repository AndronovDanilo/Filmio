<template>
  <article
    class="large-media-card group relative rounded-3xl overflow-hidden bg-[#111827] border border-white/[0.08] hover:border-indigo-500/40 shadow-2xl transition-all duration-300 h-[340px] sm:h-[400px] cursor-pointer select-none"
    role="article"
    :aria-label="`${mediaTitle} головний реліз`"
    tabindex="0"
    @keydown.enter="navigateToDetails(item.id)"
    @keydown.space.prevent="navigateToDetails(item.id)"
    @click="navigateToDetails(item.id)"
  >
    <!-- Background Backdrop Image -->
    <img
      class="large-media-card__img w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      :src="mediaPosterUrl"
      :alt="`Постер до фільму ${mediaTitle}`"
    >

    <!-- Cinematic Gradient Overlays (left fade for desktop, bottom fade for mobile) -->
    <div class="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#0B0F19] via-[#0B0F19]/85 md:via-[#0B0F19]/70 to-transparent z-10" />

    <!-- Top floating rating badge -->
    <div class="absolute top-4 left-4 z-20 flex items-center gap-2">
      <div
        class="flex items-center gap-1.5 px-3 py-1 rounded-full backdrop-blur-md bg-black/60 border border-white/15 text-amber-300 text-xs font-black shadow-lg"
        role="img"
        :aria-label="`Рейтинг: ${formattedRating} з 10`"
      >
        <svg
          class="w-3.5 h-3.5 fill-amber-400"
          viewBox="0 0 24 24"
        >
          <path d="M12 20.1l5.82 3.682c1.066.675 2.37-.322 2.09-1.584l-1.543-6.926 5.146-4.667c.94-.85.435-2.465-.799-2.567l-6.773-.602L13.29.89a1.38 1.38 0 0 0-2.581 0l-2.65 6.53-6.774.602C.052 8.126-.453 9.74.486 10.59l5.147 4.666-1.542 6.926c-.28 1.262 1.023 2.26 2.09 1.585L12 20.099z" />
        </svg>
        <span>{{ formattedRating }}</span>
      </div>
      <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm">
        Прем'єра
      </span>
    </div>

    <!-- Content Details Overlay -->
    <div
      class="large-media-card__desc absolute inset-y-0 left-0 w-full md:w-[60%] lg:w-[50%] p-6 sm:p-8 flex flex-col justify-end md:justify-center z-20"
    >
      <div class="flex items-center gap-2 mb-2 text-xs font-semibold text-indigo-400 tracking-wider uppercase">
        <svg
          class="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <rect
            x="3"
            y="4"
            width="18"
            height="18"
            rx="2"
            ry="2"
          />
          <line
            x1="16"
            y1="2"
            x2="16"
            y2="6"
          />
          <line
            x1="8"
            y1="2"
            x2="8"
            y2="6"
          />
          <line
            x1="3"
            y1="10"
            x2="21"
            y2="10"
          />
        </svg>
        <span>Реліз: {{ item.release_date || 'Скоро у кіно' }}</span>
      </div>

      <h2 class="large-media-card__title font-contrast text-2xl sm:text-3xl lg:text-4xl text-white font-bold leading-tight line-clamp-2 group-hover:text-indigo-200 transition-colors mb-3">
        {{ mediaTitle }}
      </h2>

      <p class="text-xs sm:text-sm text-slate-300/90 leading-relaxed line-clamp-2 sm:line-clamp-3 mb-6 hidden xs:block">
        {{ item.overview || 'Опис даного фільму незабаром зʼявиться на платформі.' }}
      </p>

      <div class="large-media-card__action flex items-center gap-3 pt-1">
        <div @click.stop="navigateToDetails(item.id)">
          <button-info aria-label="Переглянути деталі фільму" />
        </div>
        <div @click.stop="handleFavorites">
          <button-like
            :is-favorite="isFavorite"
            :aria-label="`${isFavorite ? 'Видалити' : 'Додати'} ${mediaTitle} в обране`"
          />
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavorites } from '@/composables/useFavorites'
import ButtonInfo from '../UI/buttonInfo.vue'
import ButtonLike from '../UI/buttonLike.vue'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  isFavorite: {
    type: Boolean,
    default: false,
  },
})

const router = useRouter()
const { toggleFavorite } = useFavorites()

const mediaTitle = computed(() => {
  return (
    props.item.title ||
    props.item.original_title ||
    props.item.name ||
    props.item.original_name ||
    'Без назви'
  )
})

const mediaPosterUrl = computed(() => {
  const path =
    props.item.backdrop_path || props.item.poster_path || props.item.posterUrl
  return path ? `https://image.tmdb.org/t/p/original${path}` : null
})

const formattedRating = computed(() => {
  const rating = Number(props.item.vote_average || props.item.rating)
  return rating ? rating.toFixed(1) : '-'
})

const navigateToDetails = (mediaId) => {
  if (mediaId) {
    router.push(`/media-details/${mediaId}`)
  }
}

const handleFavorites = async () => {
  await toggleFavorite(props.item)
}
</script>

<style scoped>
</style>

