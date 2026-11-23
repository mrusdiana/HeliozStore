<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import HeroCarousel from '@/components/store/HeroCarousel.vue'
import FlashSale from '@/components/store/FlashSale.vue'
import NewsSection from '@/components/store/NewsSection.vue'
import GameCard from '@/components/store/GameCard.vue'
import GenreChips from '@/components/store/GenreChips.vue'
import StatusState from '@/components/ui/StatusState.vue'
import api from '@/services/api'

const route = useRoute()
const router = useRouter()

const home = ref({ banners: [], promos: [], games: [] })
const genres = ref([])
const filtered = ref(null)
const loading = ref(true)
const error = ref(false)

const search = computed(() => route.query.search ?? '')
const genre = computed({
  get: () => route.query.genre ?? '',
  set: (g) => router.replace({ query: { ...route.query, genre: g || undefined } }),
})
const filtering = computed(() => !!search.value)
const list = computed(() => filtered.value ?? home.value.games)

async function load() {
  loading.value = true
  error.value = false
  try {
    const [h, g] = await Promise.all([api.get('/home'), api.get('/genres')])
    home.value = h.data
    genres.value = g.data
    await loadGames()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

async function loadGames() {
  if (!search.value && !genre.value) return (filtered.value = null)
  const { data } = await api.get('/games', { params: { search: search.value || undefined, genre: genre.value || undefined } })
  filtered.value = data.data
}

onMounted(load)
watch(() => [route.query.search, route.query.genre], () => loadGames().catch(() => (error.value = true)))
const clearFilters = () => router.replace({ query: {} })
</script>

<template>
  <div class="container-app space-y-8 pt-4 sm:space-y-10 sm:pt-6">
    <template v-if="!filtering">
      <div v-if="loading" class="skeleton aspect-video sm:aspect-16/5" />
      <HeroCarousel v-else-if="home.banners.length" :banners="home.banners" />

      <FlashSale v-if="home.promos.length" :promos="home.promos.slice(0, 4)" />
    </template>

    <section aria-labelledby="games-title">
      <h2 id="games-title" class="mb-3 text-lg font-semibold tracking-tight sm:mb-4 sm:text-xl">
        {{ filtering ? `Results for “${search}”` : 'All games' }}
      </h2>
      <GenreChips v-model="genre" :genres="genres" class="mb-5" />

      <div v-if="loading" class="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
        <div v-for="n in 12" :key="n" class="skeleton aspect-[1/1.2]" />
      </div>
      <StatusState v-else-if="error" type="error" @retry="load" />
      <StatusState v-else-if="!list.length" title="No games found" text="Try another name or genre.">
        <button type="button" class="btn-secondary mt-2" @click="clearFilters">Clear filters</button>
      </StatusState>
      <div v-else class="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
        <GameCard v-for="g in list" :key="g.id" :game="g" />
      </div>
    </section>

    <NewsSection v-if="!filtering" />
  </div>
</template>
