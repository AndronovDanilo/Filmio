import { ref } from 'vue'

class LRUCache {
  constructor(capacity = 10) {
    this.capacity = capacity
    this.cache = new Map()
  }

  get(key) {
    if (!this.cache.has(key)) {
      return undefined
    }

    const value = this.cache.get(key)
    this.cache.delete(key)
    this.cache.set(key, value)

    return value
  }

  set(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key)
    }

    this.cache.set(key, value)

    if (this.cache.size > this.capacity) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }
  }

  has(key) {
    return this.cache.has(key)
  }

  clear() {
    this.cache.clear()
  }

  size() {
    return this.cache.size
  }

  delete(key) {
    return this.cache.delete(key)
  }
}

export function useLRUCache(capacity = 10) {
  const cache = ref(new LRUCache(capacity))

  const get = (key) => {
    return cache.value.get(key)
  }

  const set = (key, value) => {
    cache.value.set(key, value)
  }

  const has = (key) => {
    return cache.value.has(key)
  }

  const clear = () => {
    cache.value.clear()
  }

  const size = () => {
    return cache.value.size()
  }

  const remove = (key) => {
    return cache.value.delete(key)
  }

  return {
    get,
    set,
    has,
    clear,
    size,
    remove
  }
}
