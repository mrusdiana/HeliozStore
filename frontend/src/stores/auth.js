import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const ready = ref(false)

  const isSignedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function init() {
    if (ready.value) return
    if (localStorage.getItem('token')) {
      try {
        user.value = (await api.get('/auth/me')).data.user
      } catch {
        localStorage.removeItem('token')
      }
    }
    ready.value = true
  }

  function setSession(data) {
    localStorage.setItem('token', data.token)
    user.value = data.user
  }

  const login = async (form) => setSession((await api.post('/auth/login', { email: form.email, password: form.password })).data)
  const register = async (form) => setSession((await api.post('/auth/register', form)).data)

  async function signOut() {
    await api.post('/auth/logout').catch(() => {})
    localStorage.removeItem('token')
    user.value = null
  }

  return { user, ready, isSignedIn, isAdmin, init, login, register, signOut }
})
