<template>
  <div
    class="media-listCard__inner w-full"
    role="region"
    aria-label="Список фільмів"
  >
    <div
      v-if="mediaDate.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 justify-items-center"
      role="list"
    >
      <div
        v-for="(media, index) in mediaDate"
        :key="media.id || media.movieId || index"
        class="media-listCard__item"
        role="listitem"
      >
        <media-card
          :item="media"
          :is-favorite="isFavorite(media.id || media.movieId)"
        />
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="media-listCard__empty flex flex-col items-center justify-center p-12 text-center bg-white/[0.02] border border-white/[0.06] rounded-3xl my-6"
      role="status"
      aria-live="polite"
    >
      <div class="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-lg">
        <svg
          class="w-8 h-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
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
        </svg>
      </div>
      <h3 class="text-lg font-bold text-white mb-1">
        Нічого не знайдено
      </h3>
      <p class="text-sm text-slate-400 max-w-sm">
        За вказаними критеріями пошуку або фільтрів фільмів не виявлено. Спробуйте змінити фільтри.
      </p>
    </div>
  </div>
</template>

<script setup>
import MediaCard from './SmallMediaCard.vue'
import { useFavorites } from '@/composables/useFavorites'

defineProps({
  mediaDate: {
    type: Array,
    default: () => [],
  },
})

const { isFavorite } = useFavorites()
</script>

<style scoped></style>

