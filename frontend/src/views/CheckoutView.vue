<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ShieldCheck, AlertTriangle } from 'lucide-vue-next'
import AppImage from '@/components/ui/AppImage.vue'
import PaymentMethodPicker from '@/components/store/PaymentMethodPicker.vue'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import { formatAccount, formatMoney } from '@/utils/format'
import api, { errorMessage } from '@/services/api'
import { pay } from '@/services/snap'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const auth = useAuthStore()
const buyNow = computed(() => route.query.mode === 'buy-now')
const placing = ref(false)
const error = ref('')
const paymentMethod = ref(cart.buyNowItem?.payment_method ?? null)

const items = computed(() =>
  buyNow.value
    ? cart.buyNowItem ? [{ id: 'buy-now', ...cart.buyNowItem }] : []
    : cart.items,
)
const total = computed(() => items.value.reduce((s, i) => s + i.product.price * i.quantity, 0))

onMounted(async () => {
  if (!buyNow.value && !auth.isSignedIn) return router.replace({ name: 'login', query: { redirect: route.fullPath } })
  if (!buyNow.value) await cart.load().catch(() => {})
  if (!items.value.length) router.replace(buyNow.value ? '/' : '/cart')
})

async function placeOrder() {
  placing.value = true
  error.value = ''
  const item = cart.buyNowItem
  const body = buyNow.value
    ? {
        source: 'buy_now',
        product_id: item.product.id,
        quantity: item.quantity,
        account_data: item.account_data,
        payment_method: paymentMethod.value,
        contact_email: item.contact.email,
        contact_whatsapp: item.contact.whatsapp || null,
      }
    : { source: 'cart', payment_method: paymentMethod.value }

  let data
  try {
    data = (await api.post('/orders', body)).data
  } catch (e) {
    const errors = e.response?.data?.errors
    error.value = errors ? Object.values(errors)[0][0] : errorMessage(e)
    placing.value = false
    return
  }

  if (!buyNow.value) cart.reset()
  await pay(data.snap_token).catch(() => {})
  placing.value = false
  const { order_number: number, contact } = data.order
  cart.buyNowItem = null
  if (auth.isSignedIn) router.push({ name: 'order', params: { number } })
  else router.push({ name: 'track', query: { number, email: contact.email } })
}
</script>

<template>
  <div class="container-app max-w-3xl pt-6">
    <h1 class="mb-6 text-[28px] font-bold tracking-tight">Review &amp; pay</h1>

    <p class="mb-4 flex gap-2.5 rounded-btn border border-warning/25 bg-warning/8 p-3 text-sm">
      <AlertTriangle class="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
      Please double-check your account details. Items are sent to these accounts.
    </p>

    <ul class="card divide-y divide-line">
      <li v-for="item in items" :key="item.id" class="flex items-center gap-3 p-4">
        <div class="size-12 shrink-0 overflow-hidden rounded-img"><AppImage :src="item.game.image_url" :alt="item.game.name" /></div>
        <div class="min-w-0 flex-1">
          <p class="text-[13px] text-muted">{{ item.game.name }}</p>
          <p class="font-semibold">{{ item.product.name }} <span class="text-muted">× {{ item.quantity }}</span></p>
          <p class="truncate font-mono text-[13px] text-primary">{{ formatAccount(item.account_data) }}</p>
        </div>
        <span class="price">{{ formatMoney(item.product.price * item.quantity) }}</span>
      </li>
    </ul>

    <section class="card mt-4 space-y-3 p-5" aria-labelledby="pay-title">
      <h2 id="pay-title" class="text-lg font-semibold">Payment method</h2>
      <PaymentMethodPicker v-model="paymentMethod" :total="total" />
    </section>

    <div class="card mt-4 space-y-4 p-5">
      <div class="flex items-baseline justify-between">
        <span class="text-muted">Total</span>
        <span class="price text-[26px]">{{ formatMoney(total) }}</span>
      </div>
      <button type="button" class="btn-primary w-full" :disabled="placing || !items.length || !paymentMethod" @click="placeOrder">
        {{ placing ? 'Placing order…' : 'Place order & pay' }}
      </button>
      <p v-if="error" class="error-text text-center" role="alert">{{ error }}</p>
      <p class="flex items-center justify-center gap-1.5 text-[13px] text-muted">
        <ShieldCheck class="size-4" aria-hidden="true" />Secure payment by Midtrans
      </p>
    </div>
  </div>
</template>
