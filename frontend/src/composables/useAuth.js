import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

export function useAuth() {
  const router = useRouter()

  const checkAuthAndRedirect = () => {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('id')

    if (token && userId) {
      router.push(`/authorization/profile/${userId}`)
      return true
    }

    return false
  }

  const checkAuthOnMount = () => {
    onMounted(() => {
      checkAuthAndRedirect()
    })
  }

  return {
    checkAuthAndRedirect,
    checkAuthOnMount
  }
}
