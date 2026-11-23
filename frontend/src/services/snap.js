const SNAP_URL = 'https://app.sandbox.midtrans.com/snap/snap.js'
let loading

function loadSnap() {
  if (window.snap) return Promise.resolve()
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SNAP_URL
    s.dataset.clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY
    s.onload = resolve
    s.onerror = () => {
      loading = null
      reject(new Error('Payment service is unavailable. Please try again.'))
    }
    document.head.append(s)
  })
  return loading
}

export async function pay(token) {
  await loadSnap()
  return new Promise((resolve) => {
    window.snap.pay(token, { onSuccess: resolve, onPending: resolve, onError: resolve, onClose: resolve })
  })
}
