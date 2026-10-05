<template>
  <header
    class="nav__bar-inner py-3 flex items-center justify-between fixed w-full transition-[top] duration-300 ease-in-out z-[1000] right-0 left-0 mx-auto px-4 md:px-8 backdrop-blur-xl bg-[#0B0F19]/85 border-b border-white/[0.08] shadow-2xl"
  >
    <div class="max-w-[1440px] w-full mx-auto flex items-center justify-between">
      <!-- Filmio Modern Logo -->
      <router-link
        to="/"
        class="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl"
        aria-label="Filmio Home"
      >
        <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-amber-400 p-[2px] shadow-lg shadow-indigo-500/25 group-hover:shadow-indigo-500/50 transition-all duration-300">
          <div class="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
            <svg
              class="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform duration-300"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm0 3v2h2V7H4zm0 4v2h2v-2H4zm0 4v2h2v-2H4zm16-8V7h-2v2h2zm0 4v-2h-2v2h2zm0 4v-2h-2v2h2zM8 7v10h8V7H8z" />
            </svg>
          </div>
        </div>
        <div class="flex flex-col">
          <span class="font-contrast text-2xl tracking-wider bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent font-bold">Filmio</span>
          <span class="text-[10px] -mt-1 font-medium tracking-widest text-indigo-400/80 uppercase">Cinematech</span>
        </div>
      </router-link>

      <!-- Desktop & Mobile Navigation Drawer -->
      <div
        class="flex items-center gap-6 md:gap-8 w-full md:w-auto p-6 md:p-0 bg-[#0E1322] md:bg-transparent z-[-1] md:z-auto absolute md:static top-full left-0 right-0 flex-col md:flex-row transition-all duration-300 border-b md:border-b-0 border-white/[0.08]"
        :class="isBurgerMenuOpen ? 'opacity-100 translate-y-0 shadow-2xl' : 'opacity-0 -translate-y-6 pointer-events-none md:pointer-events-auto md:opacity-100 md:translate-y-0'"
      >
        <nav
          class="nav__bar-navigation"
          aria-label="Основна навігація"
        >
          <ul class="nav__bar-list flex flex-col items-center md:flex-row gap-2 md:gap-1.5 p-1 rounded-2xl md:bg-white/[0.03] md:border md:border-white/[0.06]">
            <li class="nav__bar-item">
              <router-link
                to="/"
                class="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 block text-slate-300 hover:text-white hover:bg-white/[0.08]"
                active-class="!bg-indigo-600 !text-white shadow-lg shadow-indigo-600/30"
                @click="isBurgerMenuOpen = false"
              >
                Головна
              </router-link>
            </li>
            <li class="nav__bar-item">
              <router-link
                to="/discover-films"
                class="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 block text-slate-300 hover:text-white hover:bg-white/[0.08]"
                active-class="!bg-indigo-600 !text-white shadow-lg shadow-indigo-600/30"
                @click="isBurgerMenuOpen = false"
              >
                Каталог фільмів
              </router-link>
            </li>
            <li class="nav__bar-item">
              <router-link
                to="/my-list"
                class="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 block text-slate-300 hover:text-white hover:bg-white/[0.08]"
                active-class="!bg-indigo-600 !text-white shadow-lg shadow-indigo-600/30"
                @click="isBurgerMenuOpen = false"
              >
                Мій список
              </router-link>
            </li>
          </ul>
        </nav>

        <div class="nav__bar-control flex flex-col items-center md:flex-row gap-4 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-white/[0.08]">
          <search-bar />

          <!-- User Profile or Login Button -->
          <div class="flex items-center gap-3">
            <router-link
              v-if="userStore.name || userStore.photo"
              class="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-all duration-200 group"
              :to="profileUrl"
              @click="isBurgerMenuOpen = false"
            >
              <div class="relative">
                <img
                  v-if="userStore.photo"
                  :src="userStore.photo"
                  alt="Аватар користувача"
                  class="rounded-full w-8 h-8 object-cover ring-2 ring-indigo-500/50 shadow-md"
                >
                <div
                  v-else
                  class="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center font-bold text-xs text-white uppercase shadow-md"
                >
                  {{ (userStore.name || 'U')[0] }}
                </div>
              </div>
              <span class="text-xs font-medium text-slate-200 group-hover:text-white max-w-[90px] truncate">
                {{ userStore.name || 'Профіль' }}
              </span>
            </router-link>

            <!-- Logout button if authorized -->
            <button
              v-if="userStore.name || userStore.photo"
              class="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-white/[0.06] hover:border-rose-500/30 transition-all duration-200"
              title="Вийти з системи"
              aria-label="Вийти з системи"
              @click="logout"
            >
              <svg
                class="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line
                  x1="21"
                  y1="12"
                  x2="9"
                  y2="12"
                />
              </svg>
            </button>

            <!-- Login button if guest -->
            <router-link
              v-else
              to="/authorization/login"
              class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all duration-200"
              @click="isBurgerMenuOpen = false"
            >
              <svg
                class="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle
                  cx="12"
                  cy="7"
                  r="4"
                />
              </svg>
              <span>Увійти</span>
            </router-link>
          </div>
        </div>
      </div>

      <!-- Mobile Hamburger Button -->
      <button
        class="md:hidden p-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-slate-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        aria-label="Перемикач меню"
        @click="toogleBurgerMenu"
      >
        <div class="w-6 h-5 flex flex-col justify-between">
          <span
            class="block w-full h-[2px] bg-current rounded-full transition-all duration-300 origin-left"
            :class="isBurgerMenuOpen ? 'rotate-45 translate-x-1' : ''"
          />
          <span
            class="block w-full h-[2px] bg-current rounded-full transition-all duration-200"
            :class="isBurgerMenuOpen ? 'opacity-0' : 'opacity-100'"
          />
          <span
            class="block w-full h-[2px] bg-current rounded-full transition-all duration-300 origin-left"
            :class="isBurgerMenuOpen ? '-rotate-45 translate-x-1' : ''"
          />
        </div>
      </button>
    </div>
  </header>
</template>

<script setup>
import { useUserStore } from "@/stores/user";
import { useRouter } from "vue-router";
import searchBar from "../UI/searchBar.vue";
import { ref, computed } from "vue";

const isBurgerMenuOpen = ref(false);
const userStore = useUserStore();
const router = useRouter();

const profileUrl = computed(() => {
  const userId = localStorage.getItem('id');
  return userId ? `/authorization/profile/${userId}` : '/authorization/login';
});

const toogleBurgerMenu = () => {
  isBurgerMenuOpen.value = !isBurgerMenuOpen.value;
};

const logout = () => {
  userStore.logoutUser();
  isBurgerMenuOpen.value = false;
  router.push('/authorization/login');
};
</script>

<style scoped></style>
