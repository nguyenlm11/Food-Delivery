import mongoose from "mongoose"
import { CreateFoodBody, GetFoodsQuery, UpdateFoodBody } from "../interfaces/food.interface"
import { AppError } from "../errors/AppError"
import { Restaurant } from "../models/restaurant.model"
import { Food } from "../models/food.model"
import { Menu } from "../models/menu.model"
import { handleAttachModifierGroupToFood } from "./modifier.service"
import { ensureRestaurantAccess } from "./restaurant.service"
import { resolveSortField, resolveSortOrder } from "../utils/sort.util"
import { roundAmount, calculatePlatformPrice } from "../utils/helper"

const handleCreateFood = async (userId: string, role: string, params: CreateFoodBody) => {
    const { restaurantId, name, description, originalPrice, image, menuId, modifierGroupIds = [] } = params

    if (!mongoose.isValidObjectId(restaurantId)) {
        throw new AppError("Invalid ID format!", 400, "FOOD_INVALID_RESTAURANT_ID")
    }

    if (!name?.trim() || originalPrice == null || !menuId) {
        throw new AppError("Missing required fields!", 400, "FOOD_REQUIRED_FIELDS")
    }

    if (description !== undefined && typeof description !== "string") {
        throw new AppError("Food description must be a string!", 400, "FOOD_INVALID_DESCRIPTION")
    }

    if (!mongoose.isValidObjectId(menuId)) {
        throw new AppError("One or more menu IDs are invalid or don't belong to this restaurant!", 400, "FOOD_INVALID_MENU_IDS")
    }

    if (!Array.isArray(modifierGroupIds)) {
        throw new AppError("Existing modifier group IDs must be an array!", 400, "FOOD_INVALID_MODIFIER_GROUP_IDS")
    }

    const restaurant = await Restaurant.findById(restaurantId)
    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "FOOD_RESTAURANT_NOT_FOUND")
    }

    await ensureRestaurantAccess(restaurantId, userId, role, "FOOD_ACCESS_FORBIDDEN")

    const platformPrice = calculatePlatformPrice(roundAmount(originalPrice), restaurant.commissionRate)

    const validMenu = await Menu.findOne({ _id: menuId, restaurantId })
    if (!validMenu) {
        throw new AppError("One or more menu IDs are invalid or don't belong to this restaurant!", 400, "FOOD_INVALID_MENU_IDS")
    }

    const session = await mongoose.startSession()
    try {
        const createdFood = await session.withTransaction(async () => {
            const [food] = await Food.create([{
                restaurantId,
                menuId,
                name: name.trim(),
                description: description?.trim(),
                originalPrice: roundAmount(originalPrice),
                platformPrice,
                image
            }], { session })

            for (const modifierGroupId of modifierGroupIds) {
                await handleAttachModifierGroupToFood(food._id.toString(), userId, role, { modifierGroupId }, session)
            }

            return food
        })

        if (!createdFood) {
            throw new AppError("Food could not be created!", 500, "FOOD_CREATION_FAILED")
        }

        return createdFood
    }
    finally {
        await session.endSession()
    }
}

const handleGetFoodById = async (foodId: string, userId?: string, role?: string) => {
    if (!mongoose.isValidObjectId(foodId)) {
        throw new AppError("Invalid ID format!", 400, "FOOD_INVALID_ID")
    }

    const food = await Food
        .findById(foodId)
        .select("-__v")
        .lean()

    if (!food) {
        throw new AppError("Food not found!", 404, "FOOD_NOT_FOUND")
    }

    if (role === "RESTAURANT" && userId) {
        await ensureRestaurantAccess(food.restaurantId.toString(), userId, role, "FOOD_ACCESS_FORBIDDEN")
    }

    return food
}

const handleGetFoods = async (userId: string, role: string, query: GetFoodsQuery = {}) => {
    const foodFilter: Record<string, any> = {}
    const page = Math.max(1, Number(query.page) || 1)
    const limit = Math.max(1, Number(query.limit) || 12)
    const sortBy = resolveSortField(query.sortBy, ["createdAt", "updatedAt", "name", "originalPrice", "platformPrice", "status", "menu"], "createdAt")
    const sortOrder = resolveSortOrder(query.sortOrder)
    const skip = (page - 1) * limit

    if (query.restaurantId) {
        if (!mongoose.isValidObjectId(query.restaurantId)) {
            throw new AppError("Invalid restaurant ID format!", 400, "FOOD_INVALID_RESTAURANT_ID")
        }

        if (role === "RESTAURANT") {
            await ensureRestaurantAccess(query.restaurantId, userId, role, "FOOD_ACCESS_FORBIDDEN")
        }

        const restaurantExists = await Restaurant.exists({ _id: query.restaurantId })
        if (!restaurantExists) {
            throw new AppError("Restaurant not found!", 404, "FOOD_RESTAURANT_NOT_FOUND")
        }
        foodFilter.restaurantId = query.restaurantId
    }

    if (query.menuId) {
        if (!mongoose.isValidObjectId(query.menuId)) {
            throw new AppError("Invalid menu ID format!", 400, "FOOD_INVALID_MENU_ID")
        }
        foodFilter.menuId = query.menuId
    }

    if (query.status !== undefined) {
        foodFilter.status = query.status
    }
    else {
        foodFilter.status = { $ne: "DELETED" }
    }

    const search = query.search?.trim()

    if (search) {
        foodFilter.name = { $regex: search, $options: "i" }
    }

    const sortField = sortBy === "menu" ? "menuId" : sortBy
    const sort: Record<string, 1 | -1> = { [sortField]: sortOrder }

    const [foods, total] = await Promise.all([
        Food
            .find(foodFilter)
            .select("-__v")
            .populate("menuId", "_id name status")
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Food.countDocuments(foodFilter)
    ])

    return {
        foods,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    }
}

const handleUpdateFoodStatus = async (id: string, userId: string, role: string, status: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "FOOD_INVALID_ID")
    }

    if (!["ACTIVE", "INACTIVE"].includes(status)) {
        throw new AppError("Invalid status!", 400, "FOOD_INVALID_STATUS")
    }

    const food = await Food.findById(id)

    if (!food) {
        throw new AppError("Food not found!", 404, "FOOD_NOT_FOUND")
    }

    await ensureRestaurantAccess(food.restaurantId.toString(), userId, role, "FOOD_ACCESS_FORBIDDEN")

    if (food.status === "DELETED") {
        throw new AppError("Food has been deleted, restore the food first!", 400, "FOOD_DELETED")
    }

    if (food.status === status) {
        throw new AppError(`Food is already ${status === "ACTIVE" ? "available" : "unavailable"}!`, 400, "FOOD_STATUS_UNCHANGED")
    }

    food.status = status as "ACTIVE" | "INACTIVE"

    await food.save()

    return food
}

const handleRestoreFood = async (id: string, userId: string, role: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "FOOD_INVALID_ID")
    }

    const food = await Food.findById(id)

    if (!food) {
        throw new AppError("Food not found!", 404, "FOOD_NOT_FOUND")
    }

    await ensureRestaurantAccess(food.restaurantId.toString(), userId, role, "FOOD_ACCESS_FORBIDDEN")

    if (food.status !== "DELETED") {
        throw new AppError("Food has not been deleted!", 400, "FOOD_NOT_DELETED")
    }

    const menu = await Menu.findById(food.menuId).select("_id status").lean()

    if (!menu) {
        throw new AppError("Food's menu not found!", 404, "FOOD_MENU_NOT_FOUND")
    }

    if (menu.status === "DELETED") {
        throw new AppError("Food's menu has been deleted, restore the menu first!", 400, "FOOD_MENU_DELETED")
    }

    const restaurant = await Restaurant.findById(food.restaurantId).select("_id status").lean()

    if (!restaurant) {
        throw new AppError("Restaurant not found!", 404, "FOOD_RESTAURANT_NOT_FOUND")
    }

    if (restaurant.status === "DELETED") {
        throw new AppError("Restaurant has been deleted, restore the restaurant first!", 400, "FOOD_RESTAURANT_DELETED")
    }

    food.status = "ACTIVE"

    await food.save()

    return food
}

const handleDeleteFood = async (id: string, userId: string, role: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "FOOD_INVALID_ID")
    }

    const food = await Food.findById(id)

    if (!food) {
        throw new AppError("Food not found!", 404, "FOOD_NOT_FOUND")
    }

    await ensureRestaurantAccess(food.restaurantId.toString(), userId, role, "FOOD_ACCESS_FORBIDDEN")

    if (food.status === "DELETED") {
        throw new AppError("Food has already been deleted!", 400, "FOOD_ALREADY_DELETED")
    }

    food.status = "DELETED"
    await food.save()

    return food
}

const handleUpdateFood = async (foodId: string, userId: string, role: string, params: UpdateFoodBody) => {
    if (!mongoose.isValidObjectId(foodId)) {
        throw new AppError("Invalid ID format!", 400, "FOOD_INVALID_ID")
    }

    const { name, description, originalPrice, image, menuId } = params

    if (name === undefined && description === undefined && originalPrice === undefined && image === undefined && menuId === undefined) {
        throw new AppError("At least one field is required to update!", 400, "FOOD_UPDATE_FIELDS_REQUIRED")
    }

    const food = await Food.findById(foodId)

    if (!food) {
        throw new AppError("Food not found!", 404, "FOOD_NOT_FOUND")
    }

    const restaurant = await ensureRestaurantAccess(food.restaurantId.toString(), userId, role, "FOOD_ACCESS_FORBIDDEN")

    if (menuId !== undefined) {
        if (!mongoose.isValidObjectId(menuId)) {
            throw new AppError("One or more menu IDs are invalid or don't belong to this restaurant!", 400, "FOOD_INVALID_MENU_IDS")
        }

        const validMenu = await Menu.findOne({ _id: menuId, restaurantId: food.restaurantId })
        if (!validMenu) {
            throw new AppError("One or more menu IDs are invalid or don't belong to this restaurant!", 400, "FOOD_INVALID_MENU_IDS")
        }

        food.menuId = validMenu._id
    }

    if (name !== undefined) {
        if (!name.trim()) {
            throw new AppError("Food name cannot be empty!", 400, "FOOD_INVALID_NAME")
        }

        food.name = name.trim()
    }

    if (description !== undefined) {
        food.description = description.trim()
    }

    if (originalPrice !== undefined) {
        if (!Number.isFinite(originalPrice) || originalPrice < 0) {
            throw new AppError("Original price must be a valid number greater than or equal to 0!", 400, "FOOD_INVALID_PRICE")
        }

        food.originalPrice = roundAmount(originalPrice)
        food.platformPrice = calculatePlatformPrice(food.originalPrice, restaurant.commissionRate)
    }

    if (image !== undefined) {
        food.image = image.trim()
    }

    await food.save()

    return food
}

export { handleCreateFood, handleGetFoodById, handleGetFoods, handleUpdateFoodStatus, handleRestoreFood, handleUpdateFood, handleDeleteFood }
