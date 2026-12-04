import mongoose from "mongoose"
import { GetMyRestaurantsQuery, UpdateRestaurantImageBody, CreateRestaurantBody, GetRestaurantsQuery, UpdateRestaurantBody } from "../interfaces/restaurant.interface"
import { Restaurant, RestaurantCategory } from "../models/restaurant.model"
import { Category } from "../models/category.model"
import { Owner } from "../models/owner.model"
import { User } from "../models/user.model"
import { generatePassword, generateRestaurantEmail, hashPassword } from "../utils/helper"
import { resolveSortField, resolveSortOrder } from "../utils/sort.util"
import { AppError } from "../errors/AppError"
import { Role } from "../models/role.model"
import { sendAccountToMail } from "../configs/email"

const ensureRestaurantAccess = async (restaurantId: string, userId: string, role: string, errorCode: string, session?: mongoose.ClientSession) => {
    if (!mongoose.isValidObjectId(restaurantId) || !mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    if (role === "ADMIN") {
        const adminRestaurant = await Restaurant
            .findById(restaurantId)
            .session(session ?? null)
            .lean()

        if (!adminRestaurant) {
            throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
        }
        return adminRestaurant
    }

    if (role === "RESTAURANT") {
        const ownRestaurant = await Restaurant
            .findOne({ _id: restaurantId, userId })
            .session(session ?? null)
            .lean()

        if (!ownRestaurant) {
            throw new AppError("You don't have permission to access this restaurant!", 403, errorCode)
        }
        return ownRestaurant
    }

    if (role !== "OWNER") {
        throw new AppError("You don't have permission to access this restaurant!", 403, errorCode)
    }

    const owner = await Owner
        .findOne({ userId })
        .session(session ?? null)
        .lean()

    if (!owner) {
        throw new AppError("Owner account not found!", 404, "RESTAURANT_OWNER_NOT_FOUND")
    }

    const restaurant = await Restaurant
        .findOne({ _id: restaurantId, ownerId: owner._id })
        .session(session ?? null)
        .lean()

    if (!restaurant) {
        throw new AppError("You don't have permission to access this restaurant!", 403, errorCode)
    }

    return restaurant
}

const groupCategoriesByRestaurantId = (restaurantCategories: any[]) => {
    const categoriesByRestaurantId = new Map<string, any[]>()

    for (const item of restaurantCategories) {
        if (!item.categoryId) continue

        const key = item.restaurantId.toString()
        const group = categoriesByRestaurantId.get(key)

        if (group) {
            group.push(item.categoryId)
        }
        else {
            categoriesByRestaurantId.set(key, [item.categoryId])
        }
    }

    return categoriesByRestaurantId
}

const handleCreateRestaurant = async (id: string, params: CreateRestaurantBody) => {
    const { name, description, logoImage, coverImage, phone, address, longitude, latitude, openTime, closeTime, categoryIds } = params

    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_OWNER_ID")
    }

    if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
        throw new AppError("At least one category is required", 400, "RESTAURANT_CATEGORIES_REQUIRED")
    }

    const [owner, validCategories] = await Promise.all([
        Owner.findOne({ userId: id }),
        Category.find({ _id: { $in: categoryIds }, status: "ACTIVE" })
    ])

    if (!owner) {
        throw new AppError("Owner account not found!", 404, "RESTAURANT_OWNER_NOT_FOUND")
    }

    if (owner.approvalStatus !== "APPROVED") {
        throw new AppError("Owner account has not been approved!", 403, "RESTAURANT_OWNER_NOT_APPROVED")
    }

    if (validCategories.length !== categoryIds.length) {
        throw new AppError("One or more categories are invalid or inactive", 400, "RESTAURANT_INVALID_CATEGORIES")
    }

    const session = await mongoose.startSession()
    let createdRestaurantId: mongoose.Types.ObjectId | null = null

    try {
        await session.withTransaction(async () => {
            const [newRestaurant] = await Restaurant.create([{
                name,
                description,
                logoImage,
                coverImage,
                phone,
                address,
                longitude,
                latitude,
                openTime,
                closeTime,
                ownerId: owner._id
            }], { session })

            createdRestaurantId = newRestaurant._id

            const restaurantCategoryDocs = categoryIds.map((catId: string) => ({
                restaurantId: newRestaurant._id,
                categoryId: catId
            }))

            await RestaurantCategory.insertMany(restaurantCategoryDocs, { session })
        })
    }
    finally {
        await session.endSession()
    }

    const result = await Restaurant.findById(createdRestaurantId).lean()
    return result
}

const handleGetAllRestaurants = async (query: GetRestaurantsQuery) => {
    const search = query.search?.trim()
    const status = query.status
    const approvalStatus = query.approvalStatus
    const page = Math.max(1, Number(query.page) || 1)
    const limit = Math.max(1, Number(query.limit) || 10)
    const sortBy = resolveSortField(query.sortBy, ["createdAt", "updatedAt", "name", "status"], "createdAt")
    const sortOrder = resolveSortOrder(query.sortOrder)

    const skip = (page - 1) * limit
    const mongoQuery: Record<string, any> = {}

    if (query.categoryIds) {
        const catIds = Array.isArray(query.categoryIds)
            ? query.categoryIds
            : query.categoryIds.split(",").map(id => id.trim()).filter(Boolean)

        if (catIds.length > 0) {
            const matchedRestaurantCategories = await RestaurantCategory
                .find({ categoryId: { $in: catIds } })
                .select("restaurantId")
                .lean()

            const matchedRestaurantIds = matchedRestaurantCategories.map(rc => rc.restaurantId)
            mongoQuery._id = { $in: matchedRestaurantIds }
        }
    }

    if (search) {
        mongoQuery.$or = [
            { name: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { address: { $regex: search, $options: "i" } }
        ]
    }

    if (status) mongoQuery.status = status
    else mongoQuery.status = { $ne: "DELETED" }
    if (approvalStatus) mongoQuery.approvalStatus = approvalStatus

    const sort: Record<string, 1 | -1> = { [sortBy]: sortOrder }

    const [restaurants, total] = await Promise.all([
        Restaurant
            .find(mongoQuery)
            .populate({ path: "userId", select: "fullname email phone status" })
            .populate({
                path: "ownerId",
                populate: { path: "userId", select: "fullname" }
            })
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),

        Restaurant.countDocuments(mongoQuery)
    ])

    const restaurantIds = restaurants.map(r => r._id)
    const restaurantCategories = await RestaurantCategory
        .find({ restaurantId: { $in: restaurantIds } })
        .populate({ path: "categoryId", select: "name slug iconImage" })
        .lean()

    const categoriesByRestaurantId = groupCategoriesByRestaurantId(restaurantCategories)

    const result = restaurants.map(restaurant => ({
        ...restaurant,
        categories: categoriesByRestaurantId.get(restaurant._id.toString()) ?? []
    }))

    return {
        restaurants: result,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    }
}

const handleGetRestaurantById = async (id: string, userId?: string, role?: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    const restaurant = await Restaurant
        .findById(id)
        .populate({ path: "userId", select: "fullname email phone status" })
        .lean()

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    if (role === "RESTAURANT" && userId) {
        await ensureRestaurantAccess(id, userId, role, "RESTAURANT_ACCESS_FORBIDDEN")
    }

    const restaurantCategories = await RestaurantCategory
        .find({ restaurantId: restaurant._id })
        .populate({ path: "categoryId", select: "name slug iconImage" })
        .lean()

    const categories = restaurantCategories
        .map(item => item.categoryId)
        .filter(Boolean)

    return {
        ...restaurant,
        categories
    }
}

const handleDeleteRestaurant = async (id: string, userId: string, role: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    const accessibleRestaurant = await ensureRestaurantAccess(id, userId, role, "RESTAURANT_ACCESS_FORBIDDEN")

    if (accessibleRestaurant.status === "DELETED") {
        throw new AppError("Restaurant has already been deleted!", 400, "RESTAURANT_ALREADY_DELETED")
    }

    const restaurant = await Restaurant.findOneAndUpdate(
        { _id: id, status: { $ne: "DELETED" } },
        { $set: { status: "DELETED" } },
        { returnDocument: "after" }
    )

    if (!restaurant) {
        throw new AppError("Restaurant has already been deleted!", 400, "RESTAURANT_ALREADY_DELETED")
    }

    return {
        restaurantId: restaurant._id,
        status: restaurant.status
    }
}

const handleApproveRestaurant = async (id: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    const restaurant = await Restaurant.findById(id)

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    if (restaurant.approvalStatus !== "PENDING") {
        throw new AppError(`Restaurant has already been ${restaurant.approvalStatus}!`, 400, "RESTAURANT_APPROVAL_ALREADY_PROCESSED")
    }

    const owner = await Owner.findById(restaurant.ownerId).populate("userId")

    if (!owner) {
        throw new AppError("Restaurant owner not found!", 404, "RESTAURANT_OWNER_NOT_FOUND")
    }

    const accountRole = await Role.findOne({ name: "RESTAURANT" })

    if (!accountRole) {
        throw new AppError("RESTAURANT role not found in system!", 500, "RESTAURANT_ROLE_NOT_FOUND")
    }

    const autoGeneratedEmail = generateRestaurantEmail(restaurant.name)
    const autoGeneratedPassword = generatePassword()
    const hashPass = await hashPassword(autoGeneratedPassword)

    const session = await mongoose.startSession()

    try {
        await session.withTransaction(async () => {
            const [restaurantAccount] = await User.create([{
                fullname: restaurant.name,
                email: autoGeneratedEmail,
                address: restaurant.address,
                password: hashPass,
                status: "ACTIVE",
                roleId: accountRole._id
            }], { session })

            restaurant.userId = restaurantAccount._id
            restaurant.approvalStatus = "APPROVED"
            restaurant.status = "ACTIVE"

            await restaurant.save({ session })
        })
    }
    finally {
        await session.endSession()
    }

    sendAccountToMail((owner.userId as any)?.email, autoGeneratedEmail, autoGeneratedPassword)
        .catch(emailError => { console.error("Failed to send restaurant account email:", emailError) })

    return {
        restaurantId: restaurant._id,
        userId: restaurant.userId,
        status: restaurant.status,
        approvalStatus: restaurant.approvalStatus
    }
}

const handleRejectRestaurant = async (id: string, rejectionReason: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    const restaurant = await Restaurant.findById(id)

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    if (restaurant.approvalStatus !== "PENDING") {
        throw new AppError(`Restaurant has already been ${restaurant.approvalStatus.toLowerCase()}!`, 400, "RESTAURANT_APPROVAL_ALREADY_PROCESSED")
    }

    if (!rejectionReason || rejectionReason.trim() === "") {
        throw new AppError("Rejection reason is required!", 400, "RESTAURANT_REJECTION_REASON_REQUIRED")
    }

    restaurant.approvalStatus = "REJECTED"
    restaurant.rejectionReason = rejectionReason.trim()

    await restaurant.save()

    return {
        restaurantId: restaurant._id,
        status: restaurant.status,
        approvalStatus: restaurant.approvalStatus,
        rejectionReason: restaurant.rejectionReason
    }
}

const handleResubmitRestaurantApproval = async (restaurantId: string, userId: string, role: string) => {
    if (!mongoose.isValidObjectId(restaurantId) || !mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    await ensureRestaurantAccess(restaurantId, userId, role, "RESTAURANT_ACCESS_FORBIDDEN")

    const restaurant = await Restaurant.findById(restaurantId)

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    if (restaurant.approvalStatus !== "REJECTED") {
        throw new AppError(`Restaurant has already been ${restaurant.approvalStatus.toLowerCase()}!`, 400, "RESTAURANT_APPROVAL_NOT_REJECTED")
    }

    restaurant.approvalStatus = "PENDING"
    restaurant.rejectionReason = ""

    await restaurant.save()

    return {
        restaurantId: restaurant._id,
        status: restaurant.status,
        approvalStatus: restaurant.approvalStatus
    }
}

const handleUpdateRestaurantStatus = async (restaurantId: string, userId: string, role: string, status: string) => {
    if (!mongoose.isValidObjectId(restaurantId)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    const validStatuses = role === "OWNER" ? ["ACTIVE", "INACTIVE"] : ["ACTIVE", "INACTIVE", "CLOSED"]
    if (!validStatuses.includes(status)) {
        throw new AppError("Invalid status!", 400, "RESTAURANT_INVALID_STATUS")
    }

    const restaurant = await Restaurant.findById(restaurantId)

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    await ensureRestaurantAccess(restaurantId, userId, role, "RESTAURANT_ACCESS_FORBIDDEN")

    if (restaurant.status === "DELETED") {
        throw new AppError("Restaurant has been deleted, restore the restaurant first!", 400, "RESTAURANT_DELETED")
    }
    else if (restaurant.status === status) {
        throw new AppError(`Restaurant is already ${status.toLowerCase()}!`, 400, "RESTAURANT_STATUS_UNCHANGED")
    }

    if (role === "OWNER" && restaurant.approvalStatus !== "APPROVED") {
        throw new AppError("Restaurant has not been approved yet!", 403, "RESTAURANT_NOT_APPROVED")
    }

    restaurant.status = status as "ACTIVE" | "INACTIVE" | "CLOSED"

    await restaurant.save()

    return {
        restaurantId: restaurant._id,
        status: restaurant.status
    }
}

const handleRestoreRestaurant = async (restaurantId: string, userId: string, role: string) => {
    if (!mongoose.isValidObjectId(restaurantId)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    const restaurant = await Restaurant.findById(restaurantId)

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    await ensureRestaurantAccess(restaurantId, userId, role, "RESTAURANT_ACCESS_FORBIDDEN")

    if (restaurant.status !== "DELETED") {
        throw new AppError("Restaurant has not been deleted!", 400, "RESTAURANT_NOT_DELETED")
    }

    restaurant.status = "ACTIVE"

    await restaurant.save()

    return {
        restaurantId: restaurant._id,
        status: restaurant.status
    }
}

const handleUpdateRestaurant = async (restaurantId: string, userId: string, role: string, params: UpdateRestaurantBody) => {
    if (!mongoose.isValidObjectId(restaurantId) || !mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    if (!params || Object.keys(params).length === 0) {
        throw new AppError("Missing required fields!", 400, "RESTAURANT_UPDATE_FIELDS_REQUIRED")
    }

    const { name, description, phone, address, longitude, latitude, openTime, closeTime } = params

    if (name !== undefined && !name.trim()) {
        throw new AppError("Restaurant name cannot be empty!", 400, "RESTAURANT_INVALID_NAME")
    }

    if (description !== undefined && typeof description !== "string") {
        throw new AppError("Restaurant description must be a string!", 400, "RESTAURANT_INVALID_DESCRIPTION")
    }

    if (phone !== undefined && !phone.trim()) {
        throw new AppError("Restaurant phone cannot be empty!", 400, "RESTAURANT_INVALID_PHONE")
    }

    if (address !== undefined && !address.trim()) {
        throw new AppError("Restaurant address cannot be empty!", 400, "RESTAURANT_INVALID_ADDRESS")
    }

    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/

    if (openTime !== undefined && !timeRegex.test(openTime)) {
        throw new AppError("Invalid open time format! Use HH:mm.", 400, "RESTAURANT_INVALID_OPEN_TIME")
    }

    if (closeTime !== undefined && !timeRegex.test(closeTime)) {
        throw new AppError("Invalid close time format! Use HH:mm.", 400, "RESTAURANT_INVALID_CLOSE_TIME")
    }

    await ensureRestaurantAccess(restaurantId, userId, role, "RESTAURANT_ACCESS_FORBIDDEN")

    const restaurant = await Restaurant.findById(restaurantId)

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    const restaurantData: Record<string, any> = {}

    if (name !== undefined) restaurantData.name = name.trim()
    if (description !== undefined) restaurantData.description = description.trim()
    if (phone !== undefined) restaurantData.phone = phone.trim()
    if (address !== undefined) restaurantData.address = address.trim()
    if (longitude !== undefined) restaurantData.longitude = longitude
    if (latitude !== undefined) restaurantData.latitude = latitude
    if (openTime !== undefined) restaurantData.openTime = openTime
    if (closeTime !== undefined) restaurantData.closeTime = closeTime

    restaurant.set(restaurantData)

    await restaurant.save()

    return restaurant
}

const handleUpdateImageRestaurant = async (restaurantId: string, userId: string, role: string, params: UpdateRestaurantImageBody) => {
    if (!mongoose.isValidObjectId(restaurantId) || !mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_ID")
    }

    const { logoImage, coverImage } = params

    if (logoImage === undefined && coverImage === undefined) {
        throw new AppError("Missing required fields!", 400, "RESTAURANT_IMAGE_FIELDS_REQUIRED")
    }

    await ensureRestaurantAccess(restaurantId, userId, role, "RESTAURANT_ACCESS_FORBIDDEN")

    const restaurant = await Restaurant.findById(restaurantId)

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "RESTAURANT_NOT_FOUND")
    }

    const restaurantImageData: Record<string, any> = {}

    if (logoImage !== undefined) restaurantImageData.logoImage = logoImage.trim()
    if (coverImage !== undefined) restaurantImageData.coverImage = coverImage.trim()

    restaurant.set(restaurantImageData)

    const updateRestaurantImage = await restaurant.save()

    return updateRestaurantImage
}

const handleGetMyRestaurant = async (userId: string, role: string, query: GetMyRestaurantsQuery) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "RESTAURANT_INVALID_USER_ID")
    }

    const validStatuses = ["ACTIVE", "INACTIVE", "CLOSED", "DELETED"]
    const status = query.status

    if (status !== undefined && !validStatuses.includes(status)) {
        throw new AppError("Invalid restaurant status!", 400, "RESTAURANT_INVALID_STATUS")
    }

    if (role === "RESTAURANT") {
        const ownRestaurant = await Restaurant.findOne({ userId }).lean()

        if (!ownRestaurant) {
            return []
        }

        if (status && ownRestaurant.status !== status) {
            return []
        }

        const restaurantCategories = await RestaurantCategory
            .find({ restaurantId: ownRestaurant._id })
            .populate("categoryId", "name slug")
            .lean()

        return [{
            ...ownRestaurant,
            categories: groupCategoriesByRestaurantId(restaurantCategories).get(ownRestaurant._id.toString()) ?? []
        }]
    }

    const owner = await Owner.findOne({ userId })

    if (!owner) {
        throw new AppError("Owner's information doesn't exist!", 404, "RESTAURANT_OWNER_NOT_FOUND")
    }

    const filter: Record<string, any> = { ownerId: owner._id }

    if (status) {
        filter.status = status
    }
    else {
        filter.status = { $ne: "DELETED" }
    }

    const restaurants = await Restaurant
        .find(filter)
        .lean()

    if (restaurants.length === 0) {
        return []
    }

    const restaurantIds = restaurants.map(r => r._id)
    const restaurantCategories = await RestaurantCategory
        .find({ restaurantId: { $in: restaurantIds } })
        .populate("categoryId", "name slug")
        .lean()

    const categoriesByRestaurantId = groupCategoriesByRestaurantId(restaurantCategories)

    const result = restaurants.map(restaurant => ({
        ...restaurant,
        categories: categoriesByRestaurantId.get(restaurant._id.toString()) ?? []
    }))

    return result
}

export { handleCreateRestaurant, handleGetAllRestaurants, handleGetRestaurantById, handleDeleteRestaurant, handleApproveRestaurant, handleRejectRestaurant, handleResubmitRestaurantApproval, handleUpdateRestaurantStatus, handleRestoreRestaurant, handleUpdateRestaurant, handleUpdateImageRestaurant, handleGetMyRestaurant, ensureRestaurantAccess }