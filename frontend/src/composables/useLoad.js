import { onMounted, ref } from 'vue'

export function useLoad(fetcher, initial = null) {
  const data = ref(initial)
  const loading = ref(true)
  const error = ref(false)

  async function load() {
    loading.value = true
    error.value = false
    try {
      data.value = await fetcher()
    } catch {
      error.value = true
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
  return { data, loading, error, load }
}
