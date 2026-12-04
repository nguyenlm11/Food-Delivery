export const getDashboardPath = (role?: string) => {
    switch (role) {
        case "ADMIN":
            return "/admin"
        case "OWNER":
            return "/owner"
        case "RESTAURANT":
            return "/restaurant"
        default:
            return "/login"
    }
}

export const buildOwnerResourcePath = (restaurantId: string, segment: string) => {
    return `/owner/restaurants/${restaurantId}/${segment}`
}

export const extractRestaurantId = (pathname: string) => {
    const parts = pathname.split("/").filter(Boolean)

    if (parts[0] === "owner" && parts[1] === "restaurants") {
        if (!parts[2] || parts[2] === "create") {
            return ""
        }

        return parts[2]
    }

    if (parts[0] === "restaurant" && parts[1]) {
        return parts[1]
    }

    return ""
}

export const extractOwnerResourceSegment = (pathname: string) => {
    const parts = pathname.split("/").filter(Boolean)

    if (parts[0] !== "owner" || parts[1] !== "restaurants") {
        return ""
    }

    return parts[3] ?? ""
}
