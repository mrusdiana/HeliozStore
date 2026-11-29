<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search } from 'lucide-vue-next'
import OrderPanel from '@/components/store/OrderPanel.vue'
import api, { errorMessage } from '@/services/api'
import { pay as openSnap } from '@/services/snap'
import { useOrder } from '@/composables/useOrder'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()
const form = reactive({ number: route.query.number ?? '', email: route.query.email ?? '' })
const searched = ref(null)

const { order, loading: searching, notFound, error: failed, load } = useOrder(
  async () => (await api.get('/orders/track', { params: searched.value })).data.data,
)
const error = computed(() =>
  notFound.value ? "We couldn't find an order with that number and email." : failed.value ? 'Something went wrong. Please try again.' : '',
)

function search() {
  searched.value = { number: form.number.trim(), email: form.email.trim() }
  router.replace({ query: searched.value })
  return load()
}

async function check(done) {
  await load({ quiet: true })
  done()
}

async function pay() {
  try {
    await openSnap((await api.post('/orders/track/pay', searched.value)).data.snap_token)
    await load({ quiet: true })
  } catch (e) {
    toast.show(e.response ? errorMessage(e) : e.message, 'danger')
  }
}

onMounted(() => form.number && form.email && search())
</script>

<template>
  <div class="container-app max-w-3xl space-y-6 pt-6">
    <div>
      <h1 class="text-[28px] font-bold tracking-tight">Track order</h1>
      <p class="text-sm text-muted">Enter the order number from your receipt and the email you used at checkout.</p>
    </div>

    <form class="card grid gap-4 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6" @submit.prevent="search">
      <div>
        <label for="track-number" class="label">Order number</label>
        <input id="track-number" v-model="form.number" class="field font-mono uppercase" placeholder="TOP-20261118-7Q3K" required autocomplete="off" />
      </div>
      <div>
        <label for="track-email" class="label">Email</label>
        <input id="track-email" v-model="form.email" type="email" class="field" placeholder="Email" required autocomplete="email" />
      </div>
      <button type="submit" class="btn-primary" :disabled="searching">
        <Search class="size-4" aria-hidden="true" />{{ searching ? 'Searching…' : 'Track' }}
      </button>
      <p v-if="error" class="error-text sm:col-span-3" role="alert">{{ error }}</p>
    </form>

    <OrderPanel v-if="order" :order="order" @check="check" @pay="pay" />
  </div>
</template>
