// FE/WEB uses date-fns; React Native has no date library by default.
// Keep the output format consistent with FE/WEB/src/utils/dateFormat.ts:
// "dd/MM/yyyy" and "dd/MM/yyyy HH:mm".

const pad = (value: number): string => String(value).padStart(2, "0")

const toDate = (value?: string | null): Date | null => {
    if (!value) {
        return null
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return null
    }

    return date
}

export const formatDate = (value?: string | null): string => {
    const date = toDate(value)

    if (!date) {
        return "—"
    }

    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

export const formatDateTime = (value?: string | null): string => {
    const date = toDate(value)

    if (!date) {
        return "—"
    }

    return `${formatDate(value)} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// "vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước"...
export const formatRelativeTime = (value?: string | null): string => {
    const date = toDate(value)

    if (!date) {
        return "—"
    }

    const diffMs = Date.now() - date.getTime()

    if (diffMs < 0) {
        return formatDateTime(value)
    }

    const minutes = Math.floor(diffMs / 60000)

    if (minutes < 1) {
        return "vừa xong"
    }

    if (minutes < 60) {
        return `${minutes} phút trước`
    }

    const hours = Math.floor(minutes / 60)

    if (hours < 24) {
        return `${hours} giờ trước`
    }

    const days = Math.floor(hours / 24)

    if (days < 30) {
        return `${days} ngày trước`
    }

    return formatDate(value)
}
