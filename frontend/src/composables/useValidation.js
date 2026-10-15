import { ref, computed } from 'vue'

export function useValidation() {
  const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/

  const validateEmail = (email) => {
    if (!email) {
      return { valid: false, message: 'Email є обов\'язковим' }
    }

    if (!EMAIL_REGEX.test(email)) {
      return { valid: false, message: 'Введіть коректний email' }
    }

    return { valid: true, message: '' }
  }

  const validatePassword = (password) => {
    if (!password) {
      return { valid: false, message: 'Пароль є обов\'язковим' }
    }

    if (password.length < 8) {
      return { valid: false, message: 'Пароль має містити мінімум 8 символів' }
    }

    if (!PASSWORD_REGEX.test(password)) {
      return {
        valid: false,
        message: 'Пароль має містити літери та цифри'
      }
    }

    return { valid: true, message: '' }
  }

  const validateName = (name) => {
    if (!name) {
      return { valid: false, message: 'Ім\'я є обов\'язковим' }
    }

    if (name.length < 2) {
      return { valid: false, message: 'Ім\'я має містити мінімум 2 символи' }
    }

    return { valid: true, message: '' }
  }

  const createValidator = (validationFn) => {
    const value = ref('')
    const error = ref('')
    const touched = ref(false)

    const validate = () => {
      if (!touched.value) return true

      const result = validationFn(value.value)
      error.value = result.valid ? '' : result.message
      return result.valid
    }

    const touch = () => {
      touched.value = true
      validate()
    }

    const reset = () => {
      value.value = ''
      error.value = ''
      touched.value = false
    }

    const isValid = computed(() => {
      if (!touched.value) return true
      return validationFn(value.value).valid
    })

    return {
      value,
      error,
      touched,
      isValid,
      validate,
      touch,
      reset
    }
  }

  return {
    validateEmail,
    validatePassword,
    validateName,
    createValidator
  }
}
