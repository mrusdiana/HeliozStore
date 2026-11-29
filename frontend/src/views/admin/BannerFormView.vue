<script setup>
import { onMounted, reactive, ref } from 'vue'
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

const form = reactive({ title: '', subtitle: '', game_id: null, sort_order: 0, is_active: true, image: null })
const error = ref('')
const saving = ref(false)

onMounted(async () => {
  adminGames.value = (await api.get('/admin/games')).data
  form.game_id ??= adminGames.value[0]?.id
  if (!id) return
  const b = (await api.get(`/admin/banners/${id}`)).data
  editing.value = b
  Object.assign(form, { title: b.title, subtitle: b.subtitle ?? '', game_id: b.game_id, sort_order: b.sort_order, is_active: b.is_active })
})

async function save() {
  saving.value = true
  error.value = ''
  try {
    await saveForm('banners', id, form)
    toast.show('Banner saved')
    router.push('/admin/banners')
  } catch (e) {
    error.value = firstError(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageHeader :title="editing ? 'Edit banner' : 'New banner'" back-to="/admin/banners" />
  <form class="card max-w-3xl space-y-5 p-4 sm:p-6" @submit.prevent="save">
    <ImageUpload v-model="form.image" :current="editing?.image_url" wide label="Image (wide, about 16:5)" />
    <div class="grid gap-5 sm:grid-cols-2">
      <div><label for="title" class="label">Title</label><input id="title" v-model="form.title" class="field" required /></div>
      <div><label for="subtitle" class="label">Subtitle</label><input id="subtitle" v-model="form.subtitle" class="field" placeholder="Save up to 10% this week" /></div>
      <div>
        <label for="bgame" class="label">Game</label>
        <select id="bgame" v-model.number="form.game_id" class="field"><option v-for="g in adminGames" :key="g.id" :value="g.id">{{ g.name }}</option></select>
        <p class="hint">Where the banner links to.</p>
      </div>
      <div><label for="bsort" class="label">Sort order</label><input id="bsort" v-model.number="form.sort_order" type="number" min="0" class="field" /></div>
    </div>
    <label class="flex min-h-11 cursor-pointer items-center gap-3">
      <input v-model="form.is_active" type="checkbox" class="size-5 accent-primary" />
      <span class="font-semibold">Active</span><span class="text-sm text-muted">Shown on the home page</span>
    </label>
    <p v-if="error" class="error-text" role="alert">{{ error }}</p>
    <div class="flex justify-end gap-2 border-t border-line pt-5">
      <RouterLink to="/admin/banners" class="btn-ghost">Cancel</RouterLink>
      <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save banner' }}</button>
    </div>
  </form>
</template>
