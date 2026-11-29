<script setup>
import { ref } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import PageHeader from '@/components/admin/PageHeader.vue'
import ActiveBadge from '@/components/admin/ActiveBadge.vue'
import AppImage from '@/components/ui/AppImage.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import StatusState from '@/components/ui/StatusState.vue'
import api, { errorMessage } from '@/services/api'
import { useLoad } from '@/composables/useLoad'
import { useToastStore } from '@/stores/toast'

const { data: banners, loading, error, load } = useLoad(async () => (await api.get('/admin/banners')).data, [])
const toDelete = ref(null)
const toast = useToastStore()

async function confirmDelete() {
  const item = toDelete.value
  toDelete.value = null
  try {
    await api.delete(`/admin/banners/${item.id}`)
    toast.show('Deleted')
    load()
  } catch (e) {
    toast.show(errorMessage(e), 'danger')
  }
}
</script>

<template>
  <PageHeader title="Banners" new-to="/admin/banners/new" new-label="New banner" />
  <div v-if="loading" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><div v-for="n in 3" :key="n" class="skeleton h-48" /></div>
  <StatusState v-else-if="error" type="error" @retry="load" />
  <StatusState v-else-if="!banners.length" title="No banners yet" />
  <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    <article v-for="b in banners" :key="b.id" class="card overflow-hidden">
      <div class="aspect-[16/5]"><AppImage :src="b.image_url" :alt="b.title" /></div>
      <div class="flex items-start gap-2 p-4">
        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold">{{ b.title }}</p>
          <p class="text-[13px] text-muted">{{ b.game?.name }} · #{{ b.sort_order }}</p>
          <ActiveBadge :active="b.is_active" class="mt-2" />
        </div>
        <RouterLink :to="`/admin/banners/${b.id}/edit`" class="btn-icon text-muted hover:bg-surface-2 hover:text-text" :aria-label="`Edit ${b.title}`"><Pencil class="size-4" /></RouterLink>
        <button type="button" class="btn-icon text-muted hover:bg-danger/10 hover:text-danger" :aria-label="`Delete ${b.title}`" @click="toDelete = b"><Trash2 class="size-4" /></button>
      </div>
    </article>
  </div>
  <ConfirmDialog :open="!!toDelete" :title="`Delete “${toDelete?.title}”?`" text="This cannot be undone." @confirm="confirmDelete" @cancel="toDelete = null" />
</template>
