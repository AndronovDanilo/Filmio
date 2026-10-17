<template>
  <div class="media__details-inner relative min-h-screen bg-[#0B0F19] text-white">
    <!-- Cinematic Backdrop Layer -->
    <div
      v-if="detailsFilmsData.backdrop_path"
      class="media__details-background absolute top-0 left-0 right-0 h-[650px] bg-cover bg-center pointer-events-none opacity-25 filter blur-sm transition-opacity duration-700"
      :style="{
        backgroundImage: `url(https://image.tmdb.org/t/p/original${detailsFilmsData.backdrop_path})`,
      }"
    >
      <div class="absolute inset-0 bg-gradient-to-b from-[#0B0F19]/40 via-[#0B0F19]/80 to-[#0B0F19]" />
      <div class="absolute inset-0 bg-radial-vignette" />
    </div>

    <!-- Main Content Container -->
    <div class="relative z-10 pt-28 pb-16">
      <div class="page__container">
        <!-- Back Navigation Button -->
        <div class="mb-8 flex items-center justify-between">
          <button
            class="group inline-flex items-center gap-2.5 px-4 py-2 rounded-xl glass-panel text-sm font-medium text-slate-300 hover:text-white hover:border-indigo-500/40 transition-all duration-300 shadow-sm"
            @click="backPage"
          >
            <svg
              class="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-transform group-hover:-translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span>Назад до списку</span>
          </button>

          <!-- External IMDb Link if available -->
          <a
            v-if="detailsFilmsData.imdb_id"
            :href="'https://www.imdb.com/title/' + detailsFilmsData.imdb_id"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5C518]/10 hover:bg-[#F5C518]/20 border border-[#F5C518]/30 transition-all text-[#F5C518] text-xs font-bold uppercase tracking-wider"
          >
            <span>IMDb Profile</span>
            <svg
              class="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
        </div>

        <!-- Movie Details Card Grid -->
        <div class="flex flex-col lg:flex-row gap-10 items-start">
          <!-- Left: Poster Column -->
          <div class="w-full sm:w-[320px] shrink-0 mx-auto lg:mx-0">
            <div class="relative rounded-2xl overflow-hidden glass-card p-2 shadow-2xl border border-white/10 group">
              <img
                v-if="detailsFilmsData.poster_path"
                class="w-full h-auto rounded-xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                :src="'https://image.tmdb.org/t/p/original' + detailsFilmsData.poster_path"
                :alt="detailsFilmsData.title"
              >
              <div
                v-else
                class="w-full aspect-[2/3] bg-slate-800 rounded-xl flex items-center justify-center text-slate-500"
              >
                Немає постера
              </div>

              <!-- Floating Rating Badge -->
              <div
                v-if="detailsFilmsData.vote_average"
                class="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0F19]/85 backdrop-blur-md border border-amber-500/30 text-amber-400 font-bold text-sm shadow-lg"
              >
                <svg
                  class="w-4 h-4 fill-amber-400"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>{{ detailsFilmsData.vote_average.toFixed(1) }}</span>
              </div>
            </div>
          </div>

          <!-- Right: Details Information Column -->
          <div class="flex-1 flex flex-col">
            <!-- Header: Title & Year -->
            <div class="mb-4">
              <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-2 leading-tight">
                {{ detailsFilmsData.title }}
                <span class="text-slate-400 font-normal text-2xl sm:text-3xl ml-2">({{ getReleaseYear }})</span>
              </h1>

              <!-- Tagline -->
              <p
                v-if="detailsFilmsData.tagline"
                class="text-base sm:text-lg text-indigo-400/90 font-medium italic border-l-2 border-indigo-500 pl-3 mt-2"
              >
                "{{ detailsFilmsData.tagline }}"
              </p>
            </div>

            <!-- Meta Chips (Age, Date, Runtime, Genres) -->
            <div class="flex flex-wrap items-center gap-2.5 mb-6 text-sm text-slate-300">
              <!-- Age Limit -->
              <span class="px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/10 text-xs font-semibold uppercase tracking-wider text-slate-300">
                {{ detailsFilmsData.adult ? "18+" : "0+" }}
              </span>

              <!-- Release Date -->
              <div
                v-if="detailsFilmsData.release_date"
                class="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-xs text-slate-300"
              >
                <svg
                  class="w-3.5 h-3.5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span>{{ detailsFilmsData.release_date }}</span>
              </div>

              <!-- Duration -->
              <div
                v-if="detailsFilmsData.runtime"
                class="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-xs text-slate-300"
              >
                <svg
                  class="w-3.5 h-3.5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{{ getDurationMedia }}</span>
              </div>

              <!-- Genres Chips -->
              <div class="flex flex-wrap gap-1.5 items-center">
                <span
                  v-for="(genre, idx) in detailsFilmsData.genres"
                  :key="idx"
                  class="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-medium"
                >
                  {{ genre.name }}
                </span>
              </div>
            </div>

            <!-- Interactive Star Rating Display -->
            <div class="mb-6 flex items-center gap-3">
              <star-rating
                :star-size="24"
                :rating="detailsFilmsData.vote_average ? detailsFilmsData.vote_average / 2 : 0"
                :increment="0.01"
                :read-only="true"
                :glow="8"
                glow-color="#f59e0b"
                :show-rating="false"
              />
              <span
                v-if="detailsFilmsData.vote_count"
                class="text-xs text-slate-400"
              >
                ({{ detailsFilmsData.vote_count.toLocaleString() }} голосів)
              </span>
            </div>

            <!-- Overview Section -->
            <div class="mb-8 max-w-3xl">
              <h2 class="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <span class="w-1.5 h-4 bg-indigo-500 rounded-full inline-block" />
                Синопсис
              </h2>
              <p class="text-slate-300 text-base leading-relaxed">
                {{ detailsFilmsData.overview || "Опис для цього фільму наразі відсутній." }}
              </p>
            </div>

            <!-- Financial Statistics Cards (Budget & Revenue) -->
            <div
              v-if="detailsFilmsData.budget || detailsFilmsData.revenue"
              class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mb-8"
            >
              <div
                v-if="detailsFilmsData.budget"
                class="glass-panel p-4 rounded-xl flex items-center gap-3.5 border border-white/[0.06]"
              >
                <div class="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-lg">
                  💰
                </div>
                <div>
                  <div class="text-xs text-slate-400 font-medium uppercase tracking-wider">
                    Бюджет
                  </div>
                  <div class="text-lg font-bold text-white">
                    ${{ (detailsFilmsData.budget / 1_000_000).toFixed(2) }} млн
                  </div>
                </div>
              </div>

              <div
                v-if="detailsFilmsData.revenue"
                class="glass-panel p-4 rounded-xl flex items-center gap-3.5 border border-white/[0.06]"
              >
                <div class="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 text-lg">
                  📈
                </div>
                <div>
                  <div class="text-xs text-slate-400 font-medium uppercase tracking-wider">
                    Касові збори
                  </div>
                  <div class="text-lg font-bold text-white">
                    ${{ (detailsFilmsData.revenue / 1_000_000).toFixed(2) }} млн
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Page Footer -->
    <home-footer />
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import { getDetailsMovies } from "@/services/movieService";

import HomeFooter from "@/components/sections/HomeFooter.vue";
import StarRating from "vue-star-rating";

const router = useRouter();
const route = useRoute();

const detailsFilmsData = ref({});

const movieId = computed(() => route.params.id);

const getReleaseYear = computed(() => {
  return detailsFilmsData.value.release_date
    ? detailsFilmsData.value.release_date.split("-")[0]
    : "In release";
});

const getDurationMedia = computed(() => {
  const runtime = detailsFilmsData.value.runtime;
  if (!runtime) return "-";
  return `${Math.floor(runtime / 60)}h ${runtime % 60}m`;
});

const loadMovieDetails = async (id) => {
  try {
    const response = await getDetailsMovies(id);
    detailsFilmsData.value = response;
  } catch (error) {
    // Error handled silently
  }
};

const backPage = () => {
  router.back();
};

watch(
  movieId,
  (newId) => {
    if (newId) {
      loadMovieDetails(newId);
    }
  },
  { immediate: true }
);
</script>

<style scoped></style>
