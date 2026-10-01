import { ref, watch, unref } from 'vue'

export function useDebouncedRef(value, delay = 300) {
  const debouncedValue = ref(unref(value))
  let timeoutId = null

  watch(
    () => unref(value),
    (newValue) => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      timeoutId = setTimeout(() => {
        debouncedValue.value = newValue
      }, delay)
    }
  )

  return debouncedValue
}

export function debounce(fn, delay = 300) {
  let timeoutId = null

  return function debounced(...args) {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    timeoutId = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

export function useDebounce() {
  const createDebouncedFunction = (fn, delay = 300) => {
    return debounce(fn, delay)
  }

  return {
    debounce,
    useDebouncedRef,
    createDebouncedFunction
  }
}
