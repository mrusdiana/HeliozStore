import api from './api'
import { toFormData } from '@/utils/formData'

export function saveForm(resource, id, form) {
  const fd = toFormData(form)
  if (id) fd.append('_method', 'PUT')
  return api.post(id ? `/admin/${resource}/${id}` : `/admin/${resource}`, fd)
}

export const firstError = (e) => Object.values(e.response?.data?.errors ?? {})[0]?.[0] ?? e.response?.data?.message ?? 'Something went wrong. Please try again.'
