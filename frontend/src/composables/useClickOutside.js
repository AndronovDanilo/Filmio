import { onMounted, onBeforeUnmount } from 'vue'

/**
 * Gets the actual DOM element from a ref (handles both DOM refs and component refs)
 * @param {any} refValue - The ref.value to process
 * @returns {HTMLElement|null} The DOM element or null
 */
const getElement = (refValue) => {
  if (!refValue) {
    return null
  }

  // If it's already a DOM element (has contains method)
  if (refValue.contains && typeof refValue.contains === 'function') {
    return refValue
  }

  // If it's a Vue component instance, access $el
  if (refValue.$el) {
    return refValue.$el
  }

  return null
}

/**
 * Composable to detect clicks outside of a specified element
 * @param {Ref} elementRef - Vue ref to the element or component to monitor
 * @param {Function} callback - Function to call when click outside is detected
 */
export function useClickOutside(elementRef, callback) {
  const handleClickOutside = (event) => {
    const element = getElement(elementRef.value)

    if (element && !element.contains(event.target)) {
      callback()
    }
  }

  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
  })

  return {
    handleClickOutside
  }
}
