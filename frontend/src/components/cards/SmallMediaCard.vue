<template>
  <article
    class="small-media-card group relative h-[380px] w-[260px] rounded-2xl overflow-hidden bg-[#131B2E] border border-white/[0.08] hover:border-indigo-500/40 transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/15 cursor-pointer select-none"
    role="article"
    :aria-label="`${mediaTitle} movie card`"
    tabindex="0"
    @keydown.enter="navigateToDetails(mediaId)"
    @keydown.space.prevent="navigateToDetails(mediaId)"
    @click="navigateToDetails(mediaId)"
  >
    <!-- Poster Image with subtle scale on hover -->
    <img
      v-if="mediaPosterUrl"
      class="small-media-card__img w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      :src="mediaPosterUrl"
      :alt="`Постер до фільму ${mediaTitle}`"
      loading="lazy"
    >
    <div
      v-else
      class="w-full h-full bg-gradient-to-b from-[#1E293B] to-[#0F172A] flex flex-col items-center justify-center p-4 text-center text-slate-400"
    >
      <svg
        class="w-12 h-12 text-slate-600 mb-2"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
      >
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          rx="2.18"
          ry="2.18"
        />
        <line
          x1="7"
          y1="2"
          x2="7"
          y2="22"
        />
        <line
          x1="17"
          y1="2"
          x2="17"
          y2="22"
        />
        <line
          x1="2"
          y1="12"
          x2="22"
          y2="12"
        />
        <line
          x1="2"
          y1="7"
          x2="7"
          y2="7"
        />
        <line
          x1="2"
          y1="17"
          x2="7"
          y2="17"
        />
        <line
          x1="17"
          y1="17"
          x2="22"
          y2="17"
        />
        <line
          x1="17"
          y1="7"
          x2="22"
          y2="7"
        />
      </svg>
      <span class="text-xs font-semibold">{{ mediaTitle }}</span>
    </div>

    <!-- Top floating bar: Rating badge & Quick Favorite button -->
    <div class="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
      <div
        class="flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md bg-black/60 border border-white/10 text-amber-300 text-xs font-extrabold shadow-lg"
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

      <!-- Quick Like Button in Top Right -->
      <div
        class="pointer-events-auto"
        @click.stop
      >
        <button-like
          :is-favorite="isFavorite"
          :aria-label="`${isFavorite ? 'Видалити' : 'Додати'} ${mediaTitle} в обране`"
          @click="handleFavorites"
        />
      </div>
    </div>

    <!-- Bottom Permanent Gradient + Slide info -->
    <div
      class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19]/80 to-transparent pt-12 pb-4 px-4 flex flex-col justify-end z-10"
    >
      <div class="flex items-end justify-between gap-2">
        <div class="min-w-0 flex-1">
          <h3 class="font-contrast text-lg text-white font-semibold leading-snug line-clamp-2 group-hover:text-indigo-300 transition-colors">
            {{ mediaTitle }}
          </h3>
          <p class="text-xs text-slate-400 font-medium mt-1">
            {{ releaseYear }}
          </p>
        </div>

        <div @click.stop="navigateToDetails(mediaId)">
          <button-info
            aria-label="Детальніше про фільм"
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
  }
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

const mediaId = computed(() => {
  return props.item.id || props.item.movieId
})

const mediaReleaseDate = computed(() => {
  return props.item.release_date || props.item.releaseDate || props.item.first_air_date
})

const mediaPoster = computed(() => {
  return props.item.poster_path || props.item.backdrop_path || props.item.posterUrl
})

const releaseYear = computed(() => {
  if (!props.item) return 'В прокаті'
  const releaseDate = mediaReleaseDate.value
  return releaseDate ? releaseDate.split('-')[0] : 'В прокаті'
})

const formattedRating = computed(() => {
  const rating = Number(props.item.vote_average || props.item.rating)
  return rating ? rating.toFixed(1) : '-'
})

const mediaPosterUrl = computed(() => {
  const path = mediaPoster.value
  return path ? `https://image.tmdb.org/t/p/w500${path}` : null
})

const navigateToDetails = (id) => {
  if (id) {
    router.push(`/media-details/${id}`)
  }
}

const handleFavorites = async () => {
  await toggleFavorite(props.item)
}
</script>

<style scoped>
</style>