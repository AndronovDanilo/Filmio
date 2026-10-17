<template>
  <div class="filters-dropdown__inner rounded-2xl overflow-hidden bg-[#131B2E] border border-white/[0.08] shadow-md transition-all duration-200">
    <!-- Header Toggle -->
    <button
      type="button"
      class="filters-dropdown__name justify-between w-full px-5 py-4 flex items-center font-semibold text-white hover:bg-white/[0.02] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      :class="{ 'border-b border-white/[0.08]': isOpenFilter }"
      @click="toggleFilter"
    >
      <div class="flex items-center gap-2.5">
        <svg
          class="w-4 h-4 text-indigo-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        <span class="text-sm font-semibold">Фільтри пошуку</span>
      </div>
      <svg
        class="w-4 h-4 text-slate-400 transition-transform duration-200"
        :class="{ 'rotate-180 text-indigo-400': isOpenFilter }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>

    <!-- Filters List -->
    <div
      v-show="isOpenFilter"
      class="filters-dropdown__items flex flex-col divide-y divide-white/[0.06] bg-black/20"
    >
      <!-- Date Filter -->
      <div class="filters-dropdown__item p-5">
        <h6 class="filters-dropdown__item-title text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
          <svg
            class="w-3.5 h-3.5 text-indigo-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect
              x="3"
              y="4"
              width="18"
              height="18"
              rx="2"
              ry="2"
            />
            <line
              x1="16"
              y1="2"
              x2="16"
              y2="6"
            />
            <line
              x1="8"
              y1="2"
              x2="8"
              y2="6"
            />
            <line
              x1="3"
              y1="10"
              x2="21"
              y2="10"
            />
          </svg>
          <span>Період виходу</span>
        </h6>
        <div class="flex flex-col gap-2.5">
          <DatePicker
            ref="datePickerFrom"
            v-model="localFilters['release_date.gte']"
            :is-open-calendar="isOpenCalendar['release_date.gte']"
            label="З дати"
            field="release_date.gte"
            @on-date-selected="dateSelected"
            @open-calendar="toggleCalendar('release_date.gte')"
          />
          <DatePicker
            ref="datePickerTo"
            v-model="localFilters['release_date.lte']"
            :is-open-calendar="isOpenCalendar['release_date.lte']"
            label="По дату"
            field="release_date.lte"
            @on-date-selected="dateSelected"
            @open-calendar="toggleCalendar('release_date.lte')"
          />
        </div>
      </div>

      <!-- Genre Filter -->
      <div class="filters-dropdown__item p-5">
        <h6 class="filters-dropdown__item-title text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
          <svg
            class="w-3.5 h-3.5 text-indigo-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          <span>Жанри</span>
        </h6>
        <GenrePicker
          v-model="localFilters['with_genres']"
          :genre-lists="genreListsData"
          @on-genre-selected="genreSelected"
        />
      </div>

      <!-- Rating Filter -->
      <div class="filters-dropdown__item p-5">
        <h6 class="filters-dropdown__item-title text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
          <svg
            class="w-3.5 h-3.5 text-amber-400 fill-amber-400"
            viewBox="0 0 24 24"
          >
            <path d="M12 20.1l5.82 3.682c1.066.675 2.37-.322 2.09-1.584l-1.543-6.926 5.146-4.667c.94-.85.435-2.465-.799-2.567l-6.773-.602L13.29.89a1.38 1.38 0 0 0-2.581 0l-2.65 6.53-6.774.602C.052 8.126-.453 9.74.486 10.59l5.147 4.666-1.542 6.926c-.28 1.262 1.023 2.26 2.09 1.585L12 20.099z" />
          </svg>
          <span>Оцінка глядачів</span>
        </h6>
        <RangePicker
          :range-values="ratingRange"
          @on-range-selected="ratingSelected"
        />
      </div>

      <!-- Minimum Votes Filter -->
      <div class="filters-dropdown__item p-5">
        <h6 class="filters-dropdown__item-title text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
          <svg
            class="w-3.5 h-3.5 text-indigo-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle
              cx="9"
              cy="7"
              r="4"
            />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>Мінімум голосів</span>
        </h6>
        <RangePicker
          :range-values="votesRange"
          :max-value="500"
          :interval-value="100"
          @on-range-selected="votesSelected"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, reactive } from 'vue'
import { useClickOutside } from '@/composables/useClickOutside'
import DatePicker from './filters/DatePicker.vue'
import GenrePicker from './filters/GenrePicker.vue'
import RangePicker from './filters/RangePicker.vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  genreListsData: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:modelValue'])

const isOpenFilter = ref(true)
const isOpenCalendar = reactive({
  'release_date.gte': false,
  'release_date.lte': false,
})
const ratingRange = ref([0, 10])
const votesRange = ref([0])
const localFilters = ref(JSON.parse(JSON.stringify(props.modelValue)))

// Refs for DatePicker components
const datePickerFrom = ref(null)
const datePickerTo = ref(null)

// Setup click outside handlers for calendars
useClickOutside(datePickerFrom, () => closeCalendar('release_date.gte'))
useClickOutside(datePickerTo, () => closeCalendar('release_date.lte'))

const setCurrentDate = () => {
  const [day, month, year] = new Date().toLocaleDateString().split('.')
  const formattedDate = `${year}-${month}-${day}`
  localFilters.value['release_date.lte'] = formattedDate
}

onMounted(() => {
  setCurrentDate()
})

watch(
  localFilters,
  (newValue) => {
    emit('update:modelValue', newValue)
  },
  { deep: true }
)

const toggleFilter = () => {
  isOpenFilter.value = !isOpenFilter.value
}

const toggleCalendar = (type) => {
  isOpenCalendar[type] = !isOpenCalendar[type]
}

const closeCalendar = (type) => {
  isOpenCalendar[type] = false
}

const dateSelected = (date, type) => {
  localFilters.value[type] = date
  closeCalendar(type)
}

const genreSelected = (id) => {
  const current = localFilters.value['with_genres']
  const idStr = String(id)
  const genreArray = current ? current.split(',') : []

  if (genreArray.includes(idStr)) {
    localFilters.value['with_genres'] = genreArray
      .filter((item) => item !== idStr)
      .join(',')
  } else {
    genreArray.push(idStr)
    localFilters.value['with_genres'] = genreArray.join(',')
  }
}

const ratingSelected = (ratingValue, typeValue) => {
  if (typeValue === 0) {
    localFilters.value['vote_average.gte'] = ratingValue[0]
  } else {
    localFilters.value['vote_average.lte'] = ratingValue[1]
  }
}

const votesSelected = (votesValue) => {
  localFilters.value['vote_count.gte'] = votesValue
}
</script>
