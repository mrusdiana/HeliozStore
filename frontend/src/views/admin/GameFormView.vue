<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageHeader from '@/components/admin/PageHeader.vue'
import ImageUpload from '@/components/admin/ImageUpload.vue'
import AccountFieldsEditor from '@/components/admin/AccountFieldsEditor.vue'
import api from '@/services/api'
import { firstError, saveForm } from '@/services/adminForm'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()
const id = route.params.id
const editing = ref(null)
const genres = ref([])

const form = reactive({
  name: '',
  genre: '',
  currency_name: '',
  account_instructions: '',
  account_fields: [{ key: 'user_id', label: 'User ID', type: 'numeric', min: 5, max: 12, placeholder: '' }],
  is_active: true,
  sort_order: 0,
  image: null,
  banner: null,
})
const errors = ref({})
const error = ref('')
const saving = ref(false)

onMounted(async () => {
  genres.value = (await api.get('/genres')).data
  if (!id) return
  const g = (await api.get(`/admin/games/${id}`)).data
  editing.value = g
  Object.assign(form, {
    name: g.name, genre: g.genre, currency_name: g.currency_name, account_instructions: g.account_instructions ?? '',
    account_fields: g.account_fields, is_active: g.is_active, sort_order: g.sort_order,
  })
})

async function save() {
  saving.value = true
  errors.value = {}
  error.value = ''
  try {
    await saveForm('games', id, form)
    toast.show('Game saved')
    router.push('/admin/games')
  } catch (e) {
    errors.value = e.response?.data?.errors ?? {}
    error.value = firstError(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageHeader :title="editing ? `Edit ${editing.name}` : 'New game'" back-to="/admin/games" />
  <form class="card max-w-3xl space-y-5 p-4 sm:p-6" @submit.prevent="save">
    <div class="grid gap-5 sm:grid-cols-2">
      <div><label for="name" class="label">Name</label><input id="name" v-model="form.name" class="field" required /></div>
      <div>
        <label for="genre" class="label">Genre</label>
        <input id="genre" v-model="form.genre" class="field" list="genres" required />
        <datalist id="genres"><option v-for="g in genres" :key="g" :value="g" /></datalist>
      </div>
      <div><label for="currency" class="label">Currency name</label><input id="currency" v-model="form.currency_name" class="field" placeholder="Diamonds" required /></div>
      <div><label for="sort" class="label">Sort order</label><input id="sort" v-model.number="form.sort_order" type="number" min="0" class="field" /></div>
    </div>
    <div class="grid gap-5 sm:grid-cols-[auto_1fr]">
      <ImageUpload v-model="form.image" :current="editing?.image_url" label="Icon (1:1)" :error="errors.image?.[0]" />
      <ImageUpload v-model="form.banner" :current="editing?.banner_url" wide label="Game page banner (16:9, optional)" :error="errors.banner?.[0]" />
    </div>
    <div>
      <label for="instructions" class="label">Account instructions</label>
      <textarea id="instructions" v-model="form.account_instructions" rows="3" class="field py-3" />
      <p class="hint">Shown above the account form, e.g. “Find your ID in Profile”.</p>
    </div>
    <AccountFieldsEditor v-model="form.account_fields" />
    <label class="flex min-h-11 cursor-pointer items-center gap-3">
      <input v-model="form.is_active" type="checkbox" class="size-5 accent-primary" />
      <span class="font-semibold">Active</span><span class="text-sm text-muted">Shown in the store</span>
    </label>
    <p v-if="error" class="error-text" role="alert">{{ error }}</p>
    <div class="flex justify-end gap-2 border-t border-line pt-5">
      <RouterLink to="/admin/games" class="btn-ghost">Cancel</RouterLink>
      <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save game' }}</button>
    </div>
  </form>
</template>
