export function toFormData(form) {
  const fd = new FormData()
  for (const [key, value] of Object.entries(form)) {
    if (value === undefined) continue
    if (value === null) fd.append(key, '')
    else if (key === 'account_fields') {
      value.forEach((f, i) => Object.entries(f).forEach(([k, v]) => fd.append(`account_fields[${i}][${k}]`, v ?? '')))
    } else if (typeof value === 'boolean') fd.append(key, value ? 1 : 0)
    else fd.append(key, value)
  }
  return fd
}
