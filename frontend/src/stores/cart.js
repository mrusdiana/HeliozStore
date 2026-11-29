import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/services/api'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const total = ref(0)
  const canCheckout = ref(false)
  const count = computed(() => items.value.reduce((s, i) => s + i.quantity, 0))

  const buyNowItem = ref(null)

  function set(data) {
    items.value = data.items
    total.value = data.total
    canCheckout.value = data.can_checkout
  }
  function reset() {
    set({ items: [], total: 0, can_checkout: false })
  }

  const load = async () => set((await api.get('/cart')).data)
  const add = async (body) => set((await api.post('/cart/items', body)).data)
  const update = async (id, quantity) => set((await api.patch(`/cart/items/${id}`, { quantity })).data)
  const remove = async (id) => set((await api.delete(`/cart/items/${id}`)).data)

  return { items, total, canCheckout, count, buyNowItem, load, add, update, remove, reset }
})
