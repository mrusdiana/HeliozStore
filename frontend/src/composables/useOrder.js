import { onBeforeUnmount, ref, watch } from 'vue'
import { useToastStore } from '@/stores/toast'

export function useOrder(fetcher) {
  const order = ref(null)
  const loading = ref(false)
  const notFound = ref(false)
  const error = ref(false)
  const toast = useToastStore()
  let timer

  async function load({ quiet = false } = {}) {
    if (!quiet) loading.value = true
    try {
      order.value = await fetcher()
      notFound.value = error.value = false
    } catch (e) {
      if (quiet) return
      order.value = null
      notFound.value = e.response?.status === 404
      error.value = !notFound.value
    } finally {
      loading.value = false
    }
  }

  watch(
    () => order.value?.status,
    (status, before) => {
      clearInterval(timer)
      if (status === 'paid') timer = setInterval(() => load({ quiet: true }), 3000)
      if (status === 'completed' && before === 'paid') toast.show('Items delivered')
    },
  )
  onBeforeUnmount(() => clearInterval(timer))

  return { order, loading, notFound, error, load }
}
