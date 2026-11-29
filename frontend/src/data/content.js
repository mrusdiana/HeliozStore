const STORAGE = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '') + '/storage'

export const news = [
  { id: 1, tag: 'Event', title: 'Weekend top-up event: bonus Diamonds on every Mobile Legends pack', date: '2026-11-18', image_url: `${STORAGE}/banners/mobile-legends.jpg`, game_slug: 'mobile-legends' },
  { id: 2, tag: 'Patch', title: 'Genshin Impact new version: what to prepare before the banner drops', date: '2026-11-17', image_url: `${STORAGE}/banners/genshin-impact.jpg`, game_slug: 'genshin-impact' },
  { id: 3, tag: 'Esports', title: 'PUBG Mobile season finals: schedule and how to watch', date: '2026-11-16', image_url: `${STORAGE}/banners/pubg-mobile.jpg`, game_slug: 'pubg-mobile' },
  { id: 4, tag: 'Guide', title: 'Free Fire: 5 tips to spend Diamonds wisely this month', date: '2026-11-15', image_url: `${STORAGE}/banners/free-fire.jpg`, game_slug: 'free-fire' },
]

export const paymentMethods = [
  { group: 'QRIS', strip: ['qris', 'gopay', 'ovo', 'dana', 'shopeepay', 'linkaja', 'bca', 'bni', 'mandiri'], items: [{ value: 'qris', label: 'QRIS', logo: 'qris' }] },
  { group: 'E-wallet', items: [{ value: 'gopay', label: 'GoPay', logo: 'gopay' }, { value: 'shopeepay', label: 'ShopeePay', logo: 'shopeepay' }] },
  { group: 'Virtual account', items: [
    { value: 'bca_va', label: 'BCA', logo: 'bca' }, { value: 'bni_va', label: 'BNI', logo: 'bni' }, { value: 'bri_va', label: 'BRI', logo: 'bri' },
    { value: 'mandiri_va', label: 'Mandiri', logo: 'mandiri' }, { value: 'permata_va', label: 'Permata', logo: 'permata' },
  ] },
  { group: 'Convenience store', items: [{ value: 'indomaret', label: 'Indomaret', logo: 'indomaret' }, { value: 'alfamart', label: 'Alfamart', logo: 'alfamart' }] },
]
export const paymentLabel = (value) => paymentMethods.flatMap((g) => g.items).find((m) => m.value === value)?.label.split(' · ')[0]
