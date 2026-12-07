// formatCurrency must render Vietnamese dong, matching how FE/WEB renders
// money: `${amount.toLocaleString("vi-VN")}đ`.
export const formatCurrency = (amount: number): string => {
    if (typeof amount !== "number" || Number.isNaN(amount)) {
        return "0đ"
    }

    return `${amount.toLocaleString("vi-VN")}đ`
}

// Distance in metres -> a short human label ("850m", "1,2km").
export const formatDistance = (meters: number): string => {
    if (typeof meters !== "number" || Number.isNaN(meters) || meters < 0) {
        return "—"
    }

    if (meters < 1000) {
        return `${Math.round(meters)}m`
    }

    return `${(meters / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}km`
}
