<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageHeader from '@/components/admin/PageHeader.vue'
import ImageUpload from '@/components/admin/ImageUpload.vue'
import api from '@/services/api'
import { firstError, saveForm } from '@/services/adminForm'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()
const id = route.params.id
const editing = ref(null)
const adminGames = ref([])

const form = reactive({
  game_id: Number(route.query.game_id) || null,
  name: '',
  item_amount: null,
  price: null,
  original_price: null,
  stock: 0,
  is_active: true,
  image: null,
})
const error = ref('')
const saving = ref(false)
const promoError = computed(() =>
  form.original_price && form.price && form.original_price <= form.price ? 'Original price must be higher than Price.' : '',
)

onMounted(async () => {
  adminGames.value = (await api.get('/admin/games')).data
  form.game_id ??= adminGames.value[0]?.id
  if (!id) return
  const p = (await api.get(`/admin/products/${id}`)).data
  editing.value = p
  Object.assign(form, {
    game_id: p.game_id, name: p.name, item_amount: p.item_amount, price: p.price,
    original_price: p.original_price, stock: p.stock, is_active: p.is_active,
  })
})

async function save() {
  if (promoError.value) return
  saving.value = true
  error.value = ''
  try {
    await saveForm('products', id, form)
    toast.show('Package saved')
    router.push({ path: '/admin/packages', query: { game_id: form.game_id } })
  } catch (e) {
    error.value = firstError(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageHeader :title="editing ? `Edit ${editing.name}` : 'New package'" back-to="/admin/packages" />
  <form class="card max-w-3xl space-y-5 p-4 sm:p-6" @submit.prevent="save">
    <div class="grid gap-5 sm:grid-cols-2">
      <div>
        <label for="game" class="label">Game</label>
        <select id="game" v-model.number="form.game_id" class="field"><option v-for="g in adminGames" :key="g.id" :value="g.id">{{ g.name }}</option></select>
      </div>
      <div><label for="pname" class="label">Name</label><input id="pname" v-model="form.name" class="field" placeholder="86 Diamonds" required /></div>
      <div><label for="amount" class="label">Item amount</label><input id="amount" v-model.number="form.item_amount" type="number" min="1" inputmode="numeric" class="field" required /></div>
      <div><label for="stock" class="label">Stock</label><input id="stock" v-model.number="form.stock" type="number" min="0" inputmode="numeric" class="field" required /></div>
      <div><label for="price" class="label">Price (Rp)</label><input id="price" v-model.number="form.price" type="number" min="0" inputmode="numeric" class="field font-mono" required /></div>
      <div>
        <label for="original" class="label">Original price (Rp)</label>
        <input id="original" v-model.number="form.original_price" type="number" min="0" inputmode="numeric" class="field font-mono" :aria-invalid="!!promoError" aria-describedby="original-msg" />
        <p id="original-msg" :class="promoError ? 'error-text' : 'hint'">{{ promoError || 'Optional. Fill it to show this package as a promo.' }}</p>
      </div>
    </div>
    <ImageUpload v-model="form.image" :current="editing?.image_url" label="Image (optional)" />
    <label class="flex min-h-11 cursor-pointer items-center gap-3">
      <input v-model="form.is_active" type="checkbox" class="size-5 accent-primary" />
      <span class="font-semibold">Active</span><span class="text-sm text-muted">Can be bought</span>
    </label>
    <p v-if="error" class="error-text" role="alert">{{ error }}</p>
    <div class="flex justify-end gap-2 border-t border-line pt-5">
      <RouterLink to="/admin/packages" class="btn-ghost">Cancel</RouterLink>
      <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save package' }}</button>
    </div>
  </form>
</template>
