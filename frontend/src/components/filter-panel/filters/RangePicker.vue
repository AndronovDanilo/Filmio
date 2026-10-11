<template>
  <div class="filters-dropdown__item-rating px-[7px] pb-[20px]">
    <VueSlider
      v-model="rangeLocal"
      :min="minValue"
      :max="maxValue"
      :interval="intervalValue"
      marks
      @change="(v, i) => $emit('on-range-selected', v, i)"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import VueSlider from 'vue-3-slider-component'

const props = defineProps({
  rangeValues: {
    type: Array,
    default: () => [0],
  },
  minValue: {
    type: Number,
    default: 0,
  },
  maxValue: {
    type: Number,
    default: 10,
  },
  intervalValue: {
    type: Number,
    default: 1,
  },
})

defineEmits(['on-range-selected'])

const rangeLocal = ref(JSON.parse(JSON.stringify(props.rangeValues)))
</script>

<style scoped>
.slider {
  /* overwrite slider styles */
  width: 200px;
}
</style>
