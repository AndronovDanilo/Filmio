<template>
  <footer class="home__footer-inner pt-16 pb-12 mt-16 border-t border-white/[0.08] text-slate-400">
    <div class="home__footer-box flex flex-col lg:flex-row justify-between gap-12 mb-12">
      <!-- Brand & Social Column -->
      <div class="home__footer-brand max-w-sm">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-amber-400 p-[2px] shadow-md shadow-indigo-500/20">
            <div class="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
              <svg
                class="w-4 h-4 text-indigo-400"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm0 3v2h2V7H4zm0 4v2h2v-2H4zm0 4v2h2v-2H4zm16-8V7h-2v2h2zm0 4v-2h-2v2h2zm0 4v-2h-2v2h2zM8 7v10h8V7H8z" />
              </svg>
            </div>
          </div>
          <span class="font-contrast text-2xl font-bold text-white tracking-wide">Filmio</span>
        </div>
        <p class="text-sm text-slate-400 leading-relaxed mb-6">
          Сучасний веб-застосунок для пошуку, дослідження кіноновинок та створення власної персональної медіатеки улюблених фільмів.
        </p>
        <div class="home__footer-social">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Ми в соцмережах
          </p>
          <ul class="footer__social-list flex gap-3">
            <li class="footer__social-item">
              <a
                href="#"
                class="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-indigo-600/20 border border-white/[0.08] hover:border-indigo-500/40 flex items-center justify-center transition-all duration-200 group"
                aria-label="Instagram"
              >
                <img
                  src="@/assets/images/social/inst-icon.svg"
                  alt="Instagram"
                  class="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity"
                >
              </a>
            </li>
            <li class="footer__social-item">
              <a
                href="#"
                class="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-indigo-600/20 border border-white/[0.08] hover:border-indigo-500/40 flex items-center justify-center transition-all duration-200 group"
                aria-label="Facebook"
              >
                <img
                  src="@/assets/images/social/facebook-icon.svg"
                  alt="Facebook"
                  class="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity"
                >
              </a>
            </li>
            <li class="footer__social-item">
              <a
                href="#"
                class="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-indigo-600/20 border border-white/[0.08] hover:border-indigo-500/40 flex items-center justify-center transition-all duration-200 group"
                aria-label="Twitter"
              >
                <img
                  src="@/assets/images/social/twitter-icon.svg"
                  alt="Twitter"
                  class="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity"
                >
              </a>
            </li>
            <li class="footer__social-item">
              <a
                href="#"
                class="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-indigo-600/20 border border-white/[0.08] hover:border-indigo-500/40 flex items-center justify-center transition-all duration-200 group"
                aria-label="Gmail"
              >
                <img
                  src="@/assets/images/social/gmail-icon.svg"
                  alt="Gmail"
                  class="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity"
                >
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Links Columns -->
      <nav class="home__footer-nav grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
            Навігація
          </h4>
          <ul class="space-y-2.5">
            <li>
              <router-link
                to="/"
                class="hover:text-indigo-400 transition-colors"
              >
                Головна
              </router-link>
            </li>
            <li>
              <router-link
                to="/discover-films"
                class="hover:text-indigo-400 transition-colors"
              >
                Каталог фільмів
              </router-link>
            </li>
            <li>
              <router-link
                to="/my-list"
                class="hover:text-indigo-400 transition-colors"
              >
                Мій список
              </router-link>
            </li>
            <li>
              <router-link
                to="/authorization/login"
                class="hover:text-indigo-400 transition-colors"
              >
                Вхід до акаунту
              </router-link>
            </li>
          </ul>
        </div>
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
            Категорії
          </h4>
          <ul class="space-y-2.5">
            <li>
              <router-link
                to="/discover-films"
                class="hover:text-indigo-400 transition-colors"
              >
                Новинки прокату
              </router-link>
            </li>
            <li>
              <router-link
                to="/discover-films"
                class="hover:text-indigo-400 transition-colors"
              >
                Популярні фільми
              </router-link>
            </li>
            <li>
              <router-link
                to="/discover-films"
                class="hover:text-indigo-400 transition-colors"
              >
                Трендові серіали
              </router-link>
            </li>
            <li>
              <router-link
                to="/discover-films"
                class="hover:text-indigo-400 transition-colors"
              >
                Найвищий рейтинг
              </router-link>
            </li>
          </ul>
        </div>
        <div class="col-span-2 sm:col-span-1">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
            Інформація
          </h4>
          <ul class="space-y-2.5">
            <li>
              <a
                href="#"
                class="hover:text-indigo-400 transition-colors"
              >Про платформу</a>
            </li>
            <li>
              <a
                href="#"
                class="hover:text-indigo-400 transition-colors"
              >Конфіденційність</a>
            </li>
            <li>
              <a
                href="#"
                class="hover:text-indigo-400 transition-colors"
              >Умови використання</a>
            </li>
            <li>
              <a
                href="#"
                class="hover:text-indigo-400 transition-colors"
              >Підтримка</a>
            </li>
          </ul>
        </div>
      </nav>
    </div>

    <!-- Bottom Copyright -->
    <div class="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
      <p>© 2026 Filmio. Всі права захищено.</p>
      <div class="flex items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Дані синхронізовано з TMDB API</span>
      </div>
    </div>
  </footer>
</template>

<script setup>
</script>

<style scoped>
</style>
