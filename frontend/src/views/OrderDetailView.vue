<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import OrderPanel from '@/components/store/OrderPanel.vue'
import StatusState from '@/components/ui/StatusState.vue'
import api, { errorMessage } from '@/services/api'
import { pay as openSnap } from '@/services/snap'
import { useOrder } from '@/composables/useOrder'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const toast = useToastStore()
const number = () => route.params.number
const { order, loading, notFound, error, load } = useOrder(async () => (await api.get(`/orders/${number()}`)).data.data)
watch(() => route.params.number, () => load(), { immediate: true })

async function check(done) {
  try {
    order.value = (await api.post(`/orders/${number()}/check-payment`)).data.data
  } catch (e) {
    toast.show(errorMessage(e), 'danger')
  }
  done()
}

async function pay() {
  try {
    await openSnap((await api.post(`/orders/${number()}/pay`)).data.snap_token)
    await load({ quiet: true })
  } catch (e) {
    toast.show(e.response ? errorMessage(e) : e.message, 'danger')
  }
}
</script>

<template>
  <div class="container-app max-w-3xl pt-6">
    <div v-if="loading" class="space-y-4"><div class="skeleton h-16" /><div class="skeleton h-28" /><div class="skeleton h-40" /></div>
    <StatusState v-else-if="error" type="error" @retry="load" />
    <StatusState v-else-if="notFound || !order" title="We couldn't find that.">
      <RouterLink to="/orders" class="btn-secondary mt-2">My orders</RouterLink>
    </StatusState>
    <OrderPanel v-else :order="order" @check="check" @pay="pay" />
  </div>
</template>
