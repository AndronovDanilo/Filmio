<template>
  <section class="watchEverywhere__inner my-20">
    <div class="page__container">
      <div
        class="watchEverywhere__box relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-[#0E1526] border border-white/[0.08] p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-10 shadow-2xl"
      >
        <!-- Background decorative ambient glow -->
        <div class="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-indigo-600/20 filter blur-3xl pointer-events-none" />
        <div class="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-amber-500/10 filter blur-3xl pointer-events-none" />

        <div class="watchEverywhere__content max-w-xl z-10">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-1.5 h-7 rounded-full bg-gradient-to-b from-indigo-500 to-amber-400" />
            <span class="text-xs font-bold uppercase tracking-widest text-indigo-400">Універсальний доступ</span>
          </div>

          <h3 class="watchEverywhere__title text-3xl sm:text-4xl font-contrast font-bold text-white tracking-wide leading-tight mb-6">
            Відкривайте світ кіно на будь-якому пристрої
          </h3>

          <p class="watchEverywhere__desc text-sm sm:text-base text-slate-300/90 leading-relaxed mb-8">
            Платформа <strong class="text-white">Filmio</strong> повністю адаптована для комфортного перегляду на смартфонах, планшетах і ПК. Формуйте персональний список перегляду «My List» та синхронізуйте свої вподобання будь-де.
          </p>

          <router-link
            to="/discover-films"
            class="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span>Перейти до каталогу</span>
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line
                x1="5"
                y1="12"
                x2="19"
                y2="12"
              />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </router-link>
        </div>

        <div class="watchEverywhere__images z-10 flex-shrink-0 max-w-md w-full">
          <img
            src="@/assets/images/watchEveryWhere.png"
            alt="Filmio на різних пристроях"
            class="w-full h-auto object-contain filter drop-shadow-2xl hover:scale-105 transition-transform duration-500"
          >
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
</script>

<style scoped>
</style>

