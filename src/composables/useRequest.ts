import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import request from '@/utils/request'

interface UseRequestOptions {
  immediate?: boolean
  showLoading?: boolean
  showError?: boolean
}

interface UseRequestResult<T> {
  data: Ref<T | null>
  loading: Ref<boolean>
  error: Ref<string | null>
  execute: (...args: any[]) => Promise<T>
  cancel: () => void
}

export function useRequest<T = any>(
  requestFn: (...args: any[]) => Promise<any>,
  options: UseRequestOptions = {}
): UseRequestResult<T> {
  const { immediate = false, showLoading = true, showError = true } = options
  const store = useStore()

  const data = ref<T | null>(null)
  const localLoading = ref(false)
  const localError = ref<string | null>(null)

  const loading = computed(() => {
    return localLoading.value || store.getters['request/isLoading']
  })

  const error = computed(() => {
    return localError.value || store.getters['request/errorMessage']
  })

  const generateRequestKey = () => {
    return `request_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  const execute = async (...args: any[]): Promise<T> => {
    const requestKey = generateRequestKey()

    try {
      localLoading.value = true
      localError.value = null

      if (showLoading) {
        store.dispatch('request/startRequest', requestKey)
      }

      const response = await requestFn(...args)
      data.value = response.data
      return response.data
    } catch (err: any) {
      const errorMessage = err.message || '请求失败'
      localError.value = errorMessage

      if (showError) {
        store.dispatch('request/setError', errorMessage)
      }

      throw err
    } finally {
      localLoading.value = false

      if (showLoading) {
        store.dispatch('request/finishRequest', requestKey)
      }
    }
  }

  const cancel = () => {
    request.cancelAllRequests()
    store.dispatch('request/cancelAllRequests')
  }

  if (immediate) {
    execute()
  }

  return {
    data,
    loading,
    error,
    execute,
    cancel
  }
}

export default useRequest
