export const colors = {
    background: "#FFFFFF",
    surface: "#F7F8FA",
    border: "#E4E7EC",
    text: "#101828",
    textMuted: "#667085",
    primary: "#E8502A",
    success: "#12B76A",
    warning: "#F79009",
    error: "#F04438",
    info: "#2E90FA",
} as const

export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
} as const

export const radius = {
    sm: 6,
    md: 10,
    lg: 16,
    pill: 999,
} as const

export const typography = {
    title: { fontSize: 22, fontWeight: "700" },
    subtitle: { fontSize: 17, fontWeight: "600" },
    body: { fontSize: 14, fontWeight: "400" },
    caption: { fontSize: 12, fontWeight: "400" },
} as const

export type Tone = "success" | "warning" | "error" | "neutral" | "brand" | "info"

export const toneColors: Record<Tone, string> = {
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    neutral: colors.textMuted,
    brand: colors.primary,
    info: colors.info,
}
