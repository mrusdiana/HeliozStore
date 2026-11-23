<script setup>
import { ref, watch } from 'vue'
import PageHeader from '@/components/admin/PageHeader.vue'
import OrderStatusBadge from '@/components/ui/OrderStatusBadge.vue'
import StatusState from '@/components/ui/StatusState.vue'
import api from '@/services/api'
import { ORDER_STATUS, formatDate, formatMoney } from '@/utils/format'

const status = ref('')
const search = ref('')
const list = ref([])
const page = ref(1)
const lastPage = ref(1)
const loading = ref(true)
const error = ref(false)

async function load(p = 1) {
  loading.value = true
  error.value = false
  try {
    const params = { status: status.value || undefined, search: search.value.trim() || undefined, page: p }
    const { data } = await api.get('/admin/orders', { params })
    list.value = data.data
    page.value = data.page
    lastPage.value = data.last_page
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

let timer
watch(status, () => load())
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(load, 300)
})
load()
</script>

<template>
  <PageHeader title="Orders" />
  <div class="mb-4 flex flex-col gap-3 sm:flex-row">
    <label class="sm:max-w-xs sm:flex-1">
      <span class="sr-only">Search order number</span>
      <input v-model="search" type="search" class="field" placeholder="Search order number" />
    </label>
    <label class="sm:w-48">
      <span class="sr-only">Filter by status</span>
      <select v-model="status" class="field">
        <option value="">All statuses</option>
        <option v-for="(s, key) in ORDER_STATUS" :key="key" :value="key">{{ s.label }}</option>
      </select>
    </label>
  </div>

  <div v-if="loading" class="space-y-2"><div v-for="n in 5" :key="n" class="skeleton h-14" /></div>
  <StatusState v-else-if="error" type="error" @retry="load(page)" />
  <StatusState v-else-if="!list.length" title="No orders found" />
  <template v-else>
    <div class="card hidden overflow-x-auto md:block">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-line text-xs tracking-wider text-muted uppercase">
          <tr><th class="p-4">Order</th><th class="p-4">Date</th><th class="p-4">Buyer</th><th class="p-4 text-right">Total</th><th class="p-4">Status</th></tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="o in list" :key="o.order_number" class="transition hover:bg-surface-2/60">
            <td class="p-4"><RouterLink :to="`/admin/orders/${o.order_number}`" class="font-mono font-semibold text-primary hover:underline">{{ o.order_number }}</RouterLink></td>
            <td class="p-4 text-muted">{{ formatDate(o.created_at) }}</td>
            <td class="p-4">{{ (o.customer?.name ?? 'Guest') }}</td>
            <td class="price p-4 text-right">{{ formatMoney(o.total) }}</td>
            <td class="p-4"><OrderStatusBadge :status="o.status" /></td>
          </tr>
        </tbody>
      </table>
    </div>
    <ul class="space-y-3 md:hidden">
      <li v-for="o in list" :key="o.order_number">
        <RouterLink :to="`/admin/orders/${o.order_number}`" class="card block space-y-2 p-4">
          <div class="flex items-center justify-between gap-2"><span class="font-mono text-sm font-semibold">{{ o.order_number }}</span><OrderStatusBadge :status="o.status" /></div>
          <div class="flex items-center justify-between text-sm"><span class="text-muted">{{ (o.customer?.name ?? 'Guest') }} · {{ formatDate(o.created_at) }}</span><span class="price">{{ formatMoney(o.total) }}</span></div>
        </RouterLink>
      </li>
    </ul>
  </template>
  <nav v-if="!loading && lastPage > 1" class="mt-6 flex items-center justify-center gap-3" aria-label="Pages">
    <button type="button" class="btn-secondary" :disabled="page <= 1" @click="load(page - 1)">Previous</button>
    <span class="text-sm text-muted">Page {{ page }} of {{ lastPage }}</span>
    <button type="button" class="btn-secondary" :disabled="page >= lastPage" @click="load(page + 1)">Next</button>
  </nav>
</template>
