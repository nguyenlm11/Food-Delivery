const VND = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 })
const TIME_ZONE = "Asia/Ho_Chi_Minh"

export const formatMoney = (amount: number) => `${VND.format(amount)}đ`

export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" })

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("vi-VN", { timeZone: TIME_ZONE, day: "2-digit", month: "2-digit", year: "numeric" })

export const formatDateTime = (iso: string) => `${formatTime(iso)}, ${formatDate(iso)}`
