<template>
  <div class="media-list-inner min-h-screen bg-[#0B0F19] text-slate-100">
    <div class="media-list-wrapper pt-20 sm:pt-24">
      <div class="page__container mb-16 min-h-screen">
        <!-- Modern Section Header -->
        <div class="flex items-center gap-3 my-8">
          <div class="w-1.5 h-8 rounded-full bg-gradient-to-b from-indigo-500 to-amber-400" />
          <div>
            <h1 class="text-3xl sm:text-4xl font-contrast font-bold text-white tracking-wide">
              {{ pageTitle }}
            </h1>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              {{ mode === 'discover' ? 'Фільтрація та пошук фільмів за жанрами, роками та рейтингом' : 'Ваша персональна колекція улюбленого кіно' }}
            </p>
          </div>
        </div>

        <div class="media-list-box flex flex-col lg:flex-row gap-8 items-start">
          <!-- Filters Sidebar -->
          <aside class="media-list-filters w-full lg:w-[280px] lg:flex-shrink-0 flex flex-col gap-4">
            <sort-dropdown v-model="filters.sort_by" />
            <filters-dropdown
              v-model="filters"
              :genre-lists-data="genreListsData"
            />
          </aside>
          
          <!-- Movie Grid Content Area -->
          <main class="media-list-content relative w-full flex-1 min-w-0">
            <media-list-card
              v-if="!pageLoading"
              :media-date="displayedMovies"
            />
            
            <!-- Modern Loading Spinner -->
            <div
              v-else
              class="flex flex-col items-center justify-center py-32"
            >
              <div class="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
              <p class="text-sm font-medium text-slate-400 mt-4 animate-pulse">
                Завантаження фільмів...
              </p>
            </div>
          </main>
        </div>

        <!-- Pagination -->
        <div
          v-if="totalPages > 1 && !pageLoading"
          class="pagination mt-12 flex justify-center items-center"
        >
          <pagination-nav
            :total-pages="totalPages"
            :current-page="filters.page"
            @on-change-page="onChangePage"
          />
        </div>

        <home-footer />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useUserStore } from "@/stores/user";
import { getGenreMovies, getDiscoverMovies } from "@/services/movieService";
import { useLRUCache } from "@/composables/useLRUCache";

import HomeFooter from "@/components/sections/HomeFooter.vue";
import SortDropdown from "@/components/filter-panel/SortDropdown.vue";
import FiltersDropdown from "@/components/filter-panel/FiltersDropdown.vue";
import MediaListCard from "@/components/cards/MediaListCard.vue";
import PaginationNav from "@/components/UI/paginationNav.vue";

const props = defineProps({
  mode: {
    type: String,
    required: true,
    validator: (val) => ["discover", "mylist"].includes(val),
  },
});

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const genreListsData = ref([]);
const discoverMoviesData = ref([]);
const pageLoading = ref(props.mode === "discover");
const pageCache = useLRUCache(50);
const totalPages = ref(1);

const filters = ref({
  sort_by: "popularity.desc",
  page: parseInt(route.query.page) || 1,
  "release_date.gte": "",
  "release_date.lte": "",
  with_genres: "",
  "vote_average.gte": "",
  "vote_average.lte": "",
  "vote_count.gte": "",
});

const pageTitle = computed(() => {
  return props.mode === "discover" ? "Каталог фільмів" : "Мій список обраного";
});

const displayedMovies = computed(() => {
  if (props.mode === "discover") {
    return discoverMoviesData.value;
  } else {
    return filterAndSortLocalMovies();
  }
});

const filterAndSortLocalMovies = () => {
  let movies = [...userStore.favoriteMovies];

  if (filters.value["release_date.gte"]) {
    movies = movies.filter((m) => m.release_date >= filters.value["release_date.gte"]);
  }
  if (filters.value["release_date.lte"]) {
    movies = movies.filter((m) => m.release_date <= filters.value["release_date.lte"]);
  }

  if (filters.value["vote_average.gte"]) {
    movies = movies.filter((m) => (m.vote_average || 0) >= Number(filters.value["vote_average.gte"]));
  }
  if (filters.value["vote_average.lte"]) {
    movies = movies.filter((m) => (m.vote_average || 0) <= Number(filters.value["vote_average.lte"]));
  }

  if (filters.value["vote_count.gte"]) {
    movies = movies.filter((m) => (m.vote_count || 0) >= Number(filters.value["vote_count.gte"]));
  }

  if (filters.value.with_genres) {
    const selectedGenres = filters.value.with_genres.split(",").map(Number);
    movies = movies.filter((m) => {
      const movieGenres = m.genre_ids || m.genres || [];
      return selectedGenres.some((g) => movieGenres.includes(g));
    });
  }

  const [field, order] = filters.value.sort_by.split(".");
  const sortFn =
    {
      popularity: (a, b) => (b.vote_average || 0) - (a.vote_average || 0),
      release_date: (a, b) => new Date(b.release_date) - new Date(a.release_date),
      title: (a, b) => a.title.localeCompare(b.title),
      vote_average: (a, b) => (b.vote_average || 0) - (a.vote_average || 0),
    }[field] || (() => 0);

  movies.sort(sortFn);
  if (order === "asc") movies.reverse();

  if (props.mode === "mylist") {
    totalPages.value = Math.ceil(movies.length / 20);
  }

  const start = (filters.value.page - 1) * 20;
  const end = start + 20;
  return movies.slice(start, end);
};

const fetchDiscoverMovies = async () => {
  if (props.mode !== "discover") return;

  const cacheKey = JSON.stringify(filters.value);
  if (pageCache.has(cacheKey)) {
    discoverMoviesData.value = pageCache.get(cacheKey);
    pageLoading.value = false;
    return;
  }

  pageLoading.value = true;
  const { response, total_pages } = await getDiscoverMovies(filters.value);

  totalPages.value = total_pages < 500 ? total_pages : 500;

  if (Array.isArray(response)) {
    const filtered = response
      .filter(({ backdrop_path, poster_path }) => backdrop_path || poster_path)
      .slice(0, 20);
    discoverMoviesData.value = filtered;

    pageCache.set(cacheKey, filtered);
  }
  pageLoading.value = false;
};

const fetchGenreMovies = async () => {
  try {
    const response = await getGenreMovies();
    if (Array.isArray(response)) {
      genreListsData.value = response;
    }
  } catch (error) {
    // Error handled silently or can be logged to error tracking service
  }
};

const onChangePage = (newPage) => {
  if (newPage !== filters.value.page) {
    filters.value.page = newPage;
    
    // Оновлення URL тільки для discover
    if (props.mode === "discover") {
      router.push({
        path: "/discover-films",
        query: { ...route.query, page: newPage },
      });
    } else {
      router.push({
        path: "/my-list",
        query: { ...route.query, page: newPage },
      });
    }
    
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 300);
  }
};

watch(
  () => props.mode,
  async () => {
    filters.value.page = 1;

    pageCache.clear();

    await nextTick();

    if (props.mode === "discover") {
      discoverMoviesData.value = [];
      pageLoading.value = true;
      await fetchDiscoverMovies();
    }
  }
);

watch(
  filters,
  () => {
    if (props.mode === "discover") {
      fetchDiscoverMovies();
    }
  },
  { deep: true }
);

onMounted(() => {
  fetchGenreMovies();

  if (!route.query.page) {
    filters.value.page = 1;
  }

  if (props.mode === "discover") {
    fetchDiscoverMovies();
  }
});

onUnmounted(() => {
  pageCache.clear();
});
</script>

<style scoped></style>