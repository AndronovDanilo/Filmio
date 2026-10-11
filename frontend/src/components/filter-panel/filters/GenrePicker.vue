<template>
  <div class="filters-dropdown__item-genre">
    <ul class="filters-dropdown__genre-list flex flex-wrap gap-[10px]">
      <li
        v-for="item in genreLists"
        :key="item.id"
        class="filters-dropdown__genre-item bg-black/30 text-white rounded-[10px] px-[10px] py-[5px] text-[13px] select-none cursor-pointer"
        :class="{
          'ilters-dropdown__genre-item--active !bg-[#053ba3]': modelValue
            .split(',')
            .includes(String(item.id)),
        }"
        @click="genreSelected(item.id)"
      >
        {{ item.name }}
      </li>
    </ul>
  </div>
</template>

<script setup>
defineProps({
  genreLists: {
    type: Array,
    default: () => [],
  },
  modelValue: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['on-genre-selected', 'update:modelValue'])

const genreSelected = (id) => {
  emit('on-genre-selected', id)
}
</script>

<style lang="scss" scoped></style>
