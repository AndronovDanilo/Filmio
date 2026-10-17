<template>
  <div
    class="search-bar__inner relative flex items-center bg-[#151D2F]/90 border border-white/[0.08] hover:border-indigo-500/40 focus-within:border-indigo-500/60 px-3 py-1.5 rounded-xl transition-all duration-200 shadow-sm"
  >
    <div class="search-bar__control flex items-center justify-between w-full">
      <svg
        class="search-bar__icon cursor-pointer w-4 h-4 text-slate-400 hover:text-indigo-400 transition-colors flex-shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        @click="toggleSearch"
      >
        <circle
          cx="11"
          cy="11"
          r="8"
        />
        <line
          x1="21"
          y1="21"
          x2="16.65"
          y2="16.65"
        />
      </svg>
      <input
        ref="searchInput"
        v-model="searchValue"
        class="search-bar__input bg-transparent outline-none text-slate-100 text-sm placeholder-slate-400 font-medium"
        :class="{ 'ml-2.5': searchActive }"
        :style="{ width: searchActive ? (windowWidth <= 767 ? '180px' : '240px') : '0px' }"
        type="text"
        placeholder="Пошук фільмів..."
        aria-label="Пошук фільмів"
        @blur="handleBlur"
      >
      <!-- Loading spinner -->
      <svg
        v-if="isLoading"
        class="animate-spin w-3.5 h-3.5 text-indigo-400 ml-1.5 flex-shrink-0"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v8H4z"
        />
      </svg>
    </div>

    <!-- Dropdown results -->
    <div
      v-if="searchActive && searchResults.length > 0"
      class="search-bar__content absolute top-[calc(100%+8px)] right-0 md:left-0 w-[300px] md:w-[340px] bg-[#0E1526]/95 backdrop-blur-xl border border-white/[0.1] rounded-2xl overflow-hidden shadow-2xl z-50"
    >
      <div class="px-3.5 py-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase bg-white/[0.02] border-b border-white/[0.06]">
        Знайдено фільмів: {{ searchResults.length }}
      </div>
      <ul class="search-bar__list max-h-[380px] overflow-y-auto divide-y divide-white/[0.04]">
        <li
          v-for="film in searchResults"
          :key="film.id"
          class="search-bar__item p-3 flex items-center gap-3 cursor-pointer hover:bg-indigo-600/15 transition-all duration-150 group"
          @mousedown="navigateToDetails(film)"
        >
          <div class="search-bar__item-poster flex-shrink-0">
            <img
              v-if="film.poster_path"
              class="w-12 h-16 object-cover rounded-lg shadow-md border border-white/[0.06] group-hover:scale-105 transition-transform"
              :src="`https://image.tmdb.org/t/p/w185/${film.poster_path}`"
              :alt="film.title"
            >
            <div
              v-else
              class="w-12 h-16 bg-slate-800 rounded-lg flex items-center justify-center text-xs text-slate-500"
            >
              N/A
            </div>
          </div>
          <div class="search-bar__item-content min-w-0 flex-1">
            <h6 class="search-bar__item-title text-sm font-semibold text-slate-100 group-hover:text-indigo-300 truncate transition-colors">
              {{ film.title }}
            </h6>
            <p class="search-bar__item-release text-xs text-slate-400 mt-0.5">
              {{ (film.release_date || '').split('-')[0] || 'В прокаті' }}
            </p>
          </div>
          <div class="search-bar__item-rating flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold flex-shrink-0">
            <svg
              class="w-3 h-3 fill-amber-400"
              viewBox="0 0 24 24"
            >
              <path d="M12 20.1l5.82 3.682c1.066.675 2.37-.322 2.09-1.584l-1.543-6.926 5.146-4.667c.94-.85.435-2.465-.799-2.567l-6.773-.602L13.29.89a1.38 1.38 0 0 0-2.581 0l-2.65 6.53-6.774.602C.052 8.126-.453 9.74.486 10.59l5.147 4.666-1.542 6.926c-.28 1.262 1.023 2.26 2.09 1.585L12 20.099z" />
            </svg>
            <span>{{ formattedRating(film) }}</span>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { searchMovies } from "@/services/movieService";
import { ref, nextTick, watch, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const searchValue = ref("");
const searchActive = ref(false);
const searchInput = ref(null);
const searchResults = ref([]);
const isLoading = ref(false);
const windowWidth = ref(window.innerWidth);

let debounceTimer = null;

const updateWidth = () => {
  windowWidth.value = window.innerWidth;
};

const toggleSearch = () => {
  if (windowWidth.value <= 767) {
    return;
  }
  searchActive.value = !searchActive.value;
  if (searchActive.value) {
    nextTick(() => {
      searchInput.value?.focus();
    });
  }
};

onMounted(() => {
  window.addEventListener('resize', updateWidth);
  if (windowWidth.value <= 767) {
    searchActive.value = true;
  }
});

watch(windowWidth, (newWidth) => {
  if (newWidth <= 767) {
    searchActive.value = true;
  } else {
    searchActive.value = false;
  }
});

const performSearch = async (query) => {
  if (query.trim().length < 2) {
    searchResults.value = [];
    return;
  }

  isLoading.value = true;
  try {
    const response = await searchMovies(query);
    const responseFilters = (response.results || []).filter(
      ({ backdrop_path, poster_path, original_title, title }) =>
        (backdrop_path || poster_path) && (original_title || title)
    );
    searchResults.value = responseFilters || [];
  } catch (error) {
    searchResults.value = [];
  } finally {
    isLoading.value = false;
  }
};

const formattedRating = (film) => {
  const rating = Number(film?.vote_average || film?.rating);
  return rating ? rating.toFixed(1) : "-";
};

const handleBlur = () => {
  if (windowWidth.value <= 767) {
    return;
  }

  setTimeout(() => {
    searchActive.value = false;
  }, 250);
};

const navigateToDetails = (film) => {
  searchActive.value = false;
  searchValue.value = "";
  searchResults.value = [];
  router.push(`/media-details/${film.id}`);
};

watch(searchValue, (newValue) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => performSearch(newValue), 300);
});

onUnmounted(() => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  window.removeEventListener('resize', updateWidth);
});
</script>

<style scoped>
.search-bar__input {
  transition: width 0.2s ease-in-out, opacity 0.2s ease-in-out;
}

.search-bar__input[style*="width: 0"] {
  opacity: 0;
}

.search-bar__content::-webkit-scrollbar {
  width: 6px;
}

.search-bar__content::-webkit-scrollbar-thumb {
  background: #2D3748;
  border-radius: 9999px;
}
</style>
