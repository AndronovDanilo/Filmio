<template>
  <button
    type="button"
    class="h-8 w-8 flex rounded-full justify-center items-center relative backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
    :class="isFavorite ? 'bg-rose-500/20 border border-rose-500/60 shadow-lg shadow-rose-500/25' : 'bg-black/50 hover:bg-black/75 border border-white/15 hover:border-white/30 text-white'"
    :aria-label="isFavorite ? 'Видалити з обраного' : 'Додати в обране'"
    :aria-pressed="isFavorite"
  >
    <transition
      name="heart-bounce"
      mode="out-in"
    >
      <svg
        v-if="isFavorite"
        key="filled"
        class="w-4 h-4 text-rose-500 fill-rose-500 stroke-rose-500 animate-pop filter drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M12.7692 6.70483C9.53846 2.01902 4 3.90245 4 8.68256C4 13.4627 13.2308 20 13.2308 20C13.2308 20 22 13.2003 22 8.68256C22 4.16479 16.9231 2.01903 13.6923 6.70483L13.2308 7.0791L12.7692 6.70483Z"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <svg
        v-else
        key="empty"
        class="w-4 h-4 text-slate-200 stroke-current hover:scale-110 hover:text-rose-400 transition-all duration-200"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12.7692 6.70483C9.53846 2.01902 4 3.90245 4 8.68256C4 13.4627 13.2308 20 13.2308 20C13.2308 20 22 13.2003 22 8.68256C22 4.16479 16.9231 2.01903 13.6923 6.70483L13.2308 7.0791L12.7692 6.70483Z"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </transition>
  </button>
</template>

<script setup>
defineProps({
  isFavorite: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
@keyframes pop {
  0% {
    transform: scale(0.8);
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}

.animate-pop {
  animation: pop 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.heart-bounce-enter-active,
.heart-bounce-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.heart-bounce-enter-from,
.heart-bounce-leave-to {
  transform: scale(0.6);
  opacity: 0;
}
.heart-bounce-enter-to,
.heart-bounce-leave-from {
  transform: scale(1);
  opacity: 1;
}
</style>
