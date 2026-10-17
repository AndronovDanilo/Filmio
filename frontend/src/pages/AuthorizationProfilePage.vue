<template>
  <div class="profile__view-inner relative min-h-screen bg-[#0B0F19] text-white flex flex-col justify-between overflow-x-hidden">
    <!-- Ambient Gradient Background -->
    <div
      class="absolute inset-0 bg-cover bg-center pointer-events-none opacity-20 filter blur-2xl"
      :style="{ backgroundImage: `url(${bgImage})` }"
    />
    <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[160px] pointer-events-none" />

    <!-- Main Profile Content -->
    <div class="relative z-10 flex-1 pt-28 pb-16">
      <div class="page__container">
        <!-- Profile Dashboard Card -->
        <div class="glass-panel rounded-3xl p-6 sm:p-10 border border-white/10 shadow-2xl backdrop-blur-2xl relative overflow-hidden mb-12">
          <!-- Top Accent Gradient Line -->
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

          <div class="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
            <!-- Avatar with Glowing Ring -->
            <div class="relative group">
              <div class="w-32 h-32 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-xl shadow-indigo-500/20">
                <div class="w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center">
                  <img
                    v-if="userStore.photo"
                    :src="userStore.photo"
                    alt="Аватар користувача"
                    class="w-full h-full object-cover"
                  >
                  <div
                    v-else
                    class="w-full h-full bg-slate-800 flex items-center justify-center text-slate-400"
                  >
                    <svg
                      class="w-16 h-16 text-slate-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <!-- Upload Photo Overlay Pill -->
              <label
                class="absolute bottom-1 right-1 p-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg cursor-pointer transition-all hover:scale-110 active:scale-95"
                title="Оновити аватар"
              >
                <svg
                  class="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <input
                  type="file"
                  class="hidden"
                  accept="image/*"
                  @change="handleFileInput"
                >
              </label>
            </div>

            <!-- User Info Details -->
            <div class="flex-1">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wider uppercase mb-2">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Профіль користувача Filmio</span>
              </div>

              <h1 class="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight mb-2">
                Вітаємо, {{ userStore.name || "Кіноман" }}!
              </h1>

              <p class="text-sm text-slate-400 mb-6 max-w-xl">
                Керуйте своїми персональними списками, переглядайте улюблені фільми та серіали у вашому кінопросторі.
              </p>

              <!-- Actions and Stats Bar -->
              <div class="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <!-- Favorites Count Chip -->
                <div class="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-xs text-slate-300 border border-white/[0.08]">
                  <svg
                    class="w-4 h-4 text-rose-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                      clip-rule="evenodd"
                    />
                  </svg>
                  <span>Улюблених: <strong class="text-white font-bold">{{ userStore.favoriteMovies ? userStore.favoriteMovies.length : 0 }}</strong></span>
                </div>

                <!-- Change Photo Button -->
                <label class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-xs font-semibold text-slate-300 hover:text-white hover:border-indigo-500/40 transition-all shadow-sm">
                  <svg
                    class="w-4 h-4 text-indigo-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Змінити аватар</span>
                  <input
                    type="file"
                    class="hidden"
                    accept="image/*"
                    @change="handleFileInput"
                  >
                </label>

                <!-- Logout Button -->
                <button
                  class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-xs font-semibold transition-all"
                  @click="logout"
                >
                  <svg
                    class="w-4 h-4 text-rose-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  <span>Вийти</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Favorites Section -->
        <div class="profile__view-content w-full">
          <app-slider
            v-if="userStore.favoriteMovies && userStore.favoriteMovies.length"
            title="Улюблені фільми"
            :films-data="userStore.favoriteMovies"
          />

          <!-- Empty State when no favorites -->
          <div
            v-else
            class="glass-panel rounded-3xl p-12 text-center max-w-xl mx-auto border border-white/[0.08]"
          >
            <div class="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto mb-4">
              <svg
                class="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h3 class="text-xl font-bold text-white mb-2">
              Список улюблених фільмів порожній
            </h3>
            <p class="text-sm text-slate-400 mb-6">
              Натискайте на іконку сердечка на картках фільмів, щоб додавати їх до своєї персональної колекції.
            </p>
            <router-link
              to="/movies"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/25 transition-all"
            >
              <span>Відкрити каталог фільмів</span>
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Page Footer -->
    <home-footer />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { useUserStore } from "@/stores/user";
import { useRouter } from "vue-router";
import { uploadPhoto } from "@/services/authService";
import { useToast } from "vue-toastification";

import HomeFooter from "@/components/sections/HomeFooter.vue";
import bgImage from "@/assets/images/authorization-bg.jpg";
import AppSlider from "@/components/sliders/AppSlider.vue";

const router = useRouter();
const toast = useToast();

const selectedFile = ref(null);
const userStore = useUserStore();

const uploadSelectedPhoto = async () => {
  if (!selectedFile.value) return;

  try {
    const token = localStorage.getItem("token");
    await uploadPhoto(selectedFile.value, token);
    toast.success("Фото успішно завантажено!", {
      position: "bottom-right",
      timeout: 3000,
    });
    userStore.fetchUser();
  } catch (error) {
    toast.error(`Помилка при завантаженні фото. ${error}`, {
      position: "bottom-right",
      timeout: 3000,
    });
  }
};

const handleFileInput = (e) => {
  selectedFile.value = e.target.files[0];
};

const logout = () => {
  userStore.logoutUser();
  router.push("/authorization/login");
};

watch(selectedFile, (file) => {
  if (file) uploadSelectedPhoto();
});

onMounted(() => {
  userStore.fetchUser();
});
</script>