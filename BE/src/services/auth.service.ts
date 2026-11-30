import { comparePassword, generateOTP, hashPassword, hashRefreshToken } from "../utils/helper"
import { OTP, RefreshToken, User } from "../models/user.model"
import { Role } from "../models/role.model"
import { Wallet } from "../models/wallet.model"
import { Owner } from "../models/owner.model"
import { Address } from "../models/address.model"
import { sendOTPEmail } from "../configs/email"
import { AppError } from "../errors/AppError"
import jwt from 'jsonwebtoken'
import { CreateOwnerBody } from "../interfaces/owner.interface"
import mongoose from "mongoose"
import { dateOnlyToDate, isValidDateOnly } from "../utils/date.util"
import { CreateCustomerBody } from "../interfaces/user.interface"
import crypto from "crypto"

const storeRefreshToken = async (userId: mongoose.Types.ObjectId, refreshToken: string, familyId: string) => {
    const decoded = jwt.decode(refreshToken) as { exp: number }

    await RefreshToken.create({
        userId,
        tokenHash: hashRefreshToken(refreshToken),
        familyId,
        expiresAt: new Date(decoded.exp * 1000)
    })
}

const revokeTokenFamily = async (familyId: string) => {
    await RefreshToken.updateMany(
        { familyId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
    )
}

const handleLogin = async (email: string, password: string, allowedRoles: string[]) => {
    const user = await User
        .findOne({ email })
        .populate("roleId", "name")

    if (!user || !await comparePassword(password, user.password)) {
        throw new AppError("Email or password incorrect!", 400, "AUTH_INVALID_CREDENTIALS");
    }

    if (user.status === "PENDING") {
        throw new AppError("Please verify your email address first!", 400, "AUTH_EMAIL_NOT_VERIFIED")
    }

    if (user.status !== "ACTIVE") {
        throw new AppError("The account doesn't have permission to log in!", 403, "AUTH_ACCOUNT_FORBIDDEN")
    }

    const role = (user.roleId as any)?.name

    if (allowedRoles && !allowedRoles.includes(role)) {
        throw new AppError("The account doesn't have permission to log in!", 403, "AUTH_ROLE_NOT_ALLOWED")
    }

    const payload = {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        role
    }

    const accessSecret = process.env.JWT_ACCESS_SECRET!
    const refreshSecret = process.env.JWT_REFRESH_SECRET!

    const accessToken = jwt.sign(payload, accessSecret, { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN as any })
    const refreshToken = jwt.sign({ id: user._id, jti: crypto.randomUUID() }, refreshSecret, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN as any })

    await storeRefreshToken(user._id, refreshToken, crypto.randomUUID())

    return { accessToken, refreshToken }
}

const handleRefreshToken = async (refreshToken: string) => {
    let decoded: any
    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!)
    } catch (error) {
        throw new AppError("Refresh token is invalid or expired. Please login again!", 401, "AUTH_REFRESH_TOKEN_INVALID")
    }

    const tokenHash = hashRefreshToken(refreshToken)
    const storedToken = await RefreshToken.findOne({ tokenHash })

    if (!storedToken) {
        throw new AppError("Refresh token is invalid or expired. Please login again!", 401, "AUTH_REFRESH_TOKEN_INVALID")
    }

    if (storedToken.revokedAt) {
        await revokeTokenFamily(storedToken.familyId)
        throw new AppError("Refresh token has been reused. All sessions in this family have been revoked!", 401, "AUTH_REFRESH_TOKEN_REUSED")
    }

    const user = await User
        .findById(decoded.id)
        .populate("roleId", "name")

    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status !== "ACTIVE") {
        throw new AppError("The account doesn't have permission to perform this action!", 403, "AUTH_ACCOUNT_FORBIDDEN")
    }

    const payload = {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: (user.roleId as any)?.name
    }

    const accessSecret = process.env.JWT_ACCESS_SECRET!
    const refreshSecret = process.env.JWT_REFRESH_SECRET!

    const accessToken = jwt.sign(payload, accessSecret, { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN as any })
    const newRefreshToken = jwt.sign({ id: user._id, jti: crypto.randomUUID() }, refreshSecret, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN as any })
    const newTokenHash = hashRefreshToken(newRefreshToken)

    const session = await mongoose.startSession()

    try {
        const consumedToken = await session.withTransaction(async () => {
            const token = await RefreshToken.findOneAndUpdate(
                { _id: storedToken._id, revokedAt: null },
                { $set: { revokedAt: new Date(), replacedBy: newTokenHash } },
                { returnDocument: "after", session }
            )

            if (!token) {
                throw new AppError("Refresh token has been reused. All sessions in this family have been revoked!", 401, "AUTH_REFRESH_TOKEN_REUSED")
            }

            const decodedNew = jwt.decode(newRefreshToken) as { exp: number }

            await RefreshToken.create([{
                userId: user._id,
                tokenHash: newTokenHash,
                familyId: token.familyId,
                expiresAt: new Date(decodedNew.exp * 1000)
            }], { session })

            return token
        })

        if (!consumedToken) {
            throw new AppError("Refresh token has been reused. All sessions in this family have been revoked!", 401, "AUTH_REFRESH_TOKEN_REUSED")
        }
    }
    catch (error) {
        if (error instanceof AppError && error.code === "AUTH_REFRESH_TOKEN_REUSED") {
            await revokeTokenFamily(storedToken.familyId)
        }

        throw error
    }
    finally {
        await session.endSession()
    }

    return { accessToken, refreshToken: newRefreshToken }
}

const handleCustomerRegister = async (params: CreateCustomerBody) => {
    const { fullname, email, birthday, phone, password, address } = params

    if (!address || !address.addressLine?.trim()) {
        throw new AppError("A valid initial address is required!", 400, "AUTH_INVALID_CUSTOMER_ADDRESS")
    }

    if (!isValidDateOnly(birthday)) {
        throw new AppError("Invalid birthday format! Use YYYY-MM-DD.", 400, "AUTH_INVALID_BIRTHDAY")
    }

    const user = await User.findOne({ email })

    if (user) {
        throw new AppError("Email already exists!", 400, "AUTH_EMAIL_ALREADY_EXISTS")
    }

    const existingPhone = await User.findOne({ phone })

    if (existingPhone) {
        throw new AppError("Phone number already exists!", 400, "AUTH_PHONE_ALREADY_EXISTS")
    }

    const customerRole = await Role.findOne({ name: "CUSTOMER" })

    if (!customerRole) {
        throw new AppError("Customer role not found!", 400, "AUTH_CUSTOMER_ROLE_NOT_FOUND")
    }

    const hashPass = await hashPassword(password)
    const otp = generateOTP()

    const session = await mongoose.startSession()
    let createdUserId: mongoose.Types.ObjectId | null = null

    try {
        await session.withTransaction(async () => {
            const newUser = new User({
                fullname: fullname.trim(),
                email: email.trim(),
                birthday: dateOnlyToDate(birthday),
                address: address.addressLine?.trim(),
                phone: phone.trim(),
                password: hashPass,
                roleId: customerRole._id
            })

            await newUser.save({ session })
            createdUserId = newUser._id

            const defaultAddress = new Address({
                customerId: newUser._id,
                recipientName: fullname.trim(),
                recipientPhone: phone.trim(),
                addressLine: address.addressLine?.trim(),
                longitude: address.longitude,
                latitude: address.latitude,
                isDefault: true
            })

            await defaultAddress.save({ session })

            await OTP.create([{
                userId: newUser._id,
                otp,
                type: "REGISTER",
                expiresAt: new Date(Date.now() + 5 * 60 * 1000)
            }], { session })
        })
    } finally {
        await session.endSession()
    }

    try {
        await sendOTPEmail(email, otp)
    } catch (emailError) {
        console.error("Failed to send OTP email:", emailError)
    }

    return await User
        .findById(createdUserId)
        .select("-password")
        .populate("roleId", "name")
        .lean()
}

const handleOwnerRegister = async (param: CreateOwnerBody) => {
    const { fullname, email, birthday, address, phone, password, citizenId, citizenImages, taxCode, bankAccount } = param

    if (!fullname || !email || !password || !phone || !birthday || !address || !citizenId || !bankAccount) {
        throw new AppError("Missing required fields!", 400, "AUTH_REQUIRED_FIELDS")
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new AppError("Invalid email format!", 400, "AUTH_INVALID_EMAIL")
    }

    if (!isValidDateOnly(birthday)) {
        throw new AppError("Invalid birthday format! Use YYYY-MM-DD.", 400, "AUTH_INVALID_BIRTHDAY")
    }

    if (!/(84|0[3|5|7|8|9])+([0-9]{8})\b/.test(phone)) {
        throw new AppError("Invalid phone number format!", 400, "AUTH_INVALID_PHONE")
    }

    if (password.length < 6) {
        throw new AppError("Password must be at least 6 characters long!", 400, "AUTH_INVALID_PASSWORD")
    }

    if (!/^\d{12}$/.test(citizenId)) {
        throw new AppError("Citizen ID must contain exactly 12 digits!", 400, "AUTH_INVALID_CITIZEN_ID")
    }

    if (taxCode && !/^\d{10}(-\d{3})?$/.test(taxCode)) {
        throw new AppError("Invalid tax code! Must be 10 or 13 digits (format: XXXXXXXXXX-XXX)", 400, "AUTH_INVALID_TAX_CODE")
    }

    if (typeof bankAccount !== "object" || !bankAccount.bankName || !bankAccount.accountNumber || !bankAccount.accountHolder) {
        throw new AppError("Invalid bank account details! Required: bankName, accountNumber, accountHolder", 400, "AUTH_INVALID_BANK_ACCOUNT")
    }

    const [existEmail, existPhone, existCitizen, ownerRole] = await Promise.all([
        User.findOne({ email }),
        User.findOne({ phone }),
        Owner.findOne({ citizenId }),
        Role.findOne({ name: "OWNER" })
    ])

    if (existEmail) throw new AppError("Email already exists!", 400, "AUTH_EMAIL_ALREADY_EXISTS")
    if (existPhone) throw new AppError("Phone number already exists!", 400, "AUTH_PHONE_ALREADY_EXISTS")
    if (existCitizen) throw new AppError("Citizen ID already registered!", 400, "AUTH_CITIZEN_ID_ALREADY_EXISTS")
    if (!ownerRole) throw new AppError("Owner role not found in system!", 500, "AUTH_OWNER_ROLE_NOT_FOUND")

    const hashPass = await hashPassword(password)
    const otp = generateOTP()

    const session = await mongoose.startSession()
    let createdUserId: mongoose.Types.ObjectId | null = null

    try {
        await session.withTransaction(async () => {
            const [newUser] = await User.create([{
                fullname,
                email,
                birthday: dateOnlyToDate(birthday),
                address,
                phone,
                status: "PENDING",
                password: hashPass,
                roleId: ownerRole._id
            }], { session })

            createdUserId = newUser._id

            await Owner.create([{
                userId: newUser._id,
                citizenId,
                citizenImages,
                taxCode,
                bankAccount,
                approvalStatus: "PENDING",
            }], { session })

            await OTP.create([{
                userId: newUser._id,
                otp: otp,
                type: "REGISTER",
                expiresAt: new Date(Date.now() + 5 * 60 * 1000)
            }], { session })
        })
    }
    finally {
        await session.endSession()
    }

    try {
        await sendOTPEmail(email, otp)
    }
    catch (emailError) {
        console.error("Failed to send OTP email:", emailError)
    }

    const result = await Owner.findOne({ userId: createdUserId })
        .populate({
            path: "userId",
            select: "-password -__v"
        })
        .lean()

    return result
}

const MAX_OTP_ATTEMPTS = 5

const registerFailedOTPAttempt = async (ot: any) => {
    if (!ot) {
        return
    }

    ot.attempts = (ot.attempts ?? 0) + 1

    if (ot.attempts >= MAX_OTP_ATTEMPTS) {
        await OTP.deleteOne({ _id: ot._id })
        return
    }

    await ot.save()
}

const handleVerifyOTP = async (email: string, otp: string) => {
    const user = await User.findOne({ email })

    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status === "DELETED") {
        throw new AppError("This account has been deleted!", 400, "AUTH_ACCOUNT_DELETED")
    }

    if (user.status !== "PENDING") {
        throw new AppError("Account is already verified or unavailable!", 400, "AUTH_ACCOUNT_ALREADY_VERIFIED")
    }

    const ot = await OTP.findOne({ userId: user._id, type: "REGISTER" })

    if (!ot || ot.otp !== otp) {
        await registerFailedOTPAttempt(ot)

        throw new AppError("Invalid OTP!", 400, "AUTH_INVALID_OTP")
    }

    if (ot.expiresAt < new Date()) {
        await OTP.deleteOne({ _id: ot._id })
        throw new AppError("OTP expired!", 400, "AUTH_OTP_EXPIRED")
    }

    const role = await Role.findById(user.roleId)

    if (!role) {
        throw new AppError("User role not found!", 404, "AUTH_USER_ROLE_NOT_FOUND")
    }

    const session = await mongoose.startSession()
    try {
        await session.withTransaction(async () => {
            await User.updateOne({ _id: user._id }, { status: "ACTIVE" }, { session })
            await OTP.deleteOne({ _id: ot._id }, { session })

            if (role.name === "CUSTOMER") {
                await Wallet.create([{ userId: user._id, balance: 0 }], { session })
            }
        })
    }
    finally {
        await session.endSession()
    }

    return {
        userId: user._id,
        status: "ACTIVE"
    }
}

const handleResendOTP = async (email: string) => {
    const user = await User.findOne({ email })
    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status === "DELETED") {
        throw new AppError("This account has been deleted!", 400, "AUTH_ACCOUNT_DELETED")
    }

    if (user.status !== "PENDING") {
        throw new AppError("Account is already verified or unavailable!", 400, "AUTH_ACCOUNT_ALREADY_VERIFIED")
    }

    const recentOTP = await OTP.findOne({ userId: user._id, type: "REGISTER" }).sort({ createdAt: -1 })
    if (recentOTP) {
        const timeDiffInSeconds = (Date.now() - new Date(recentOTP.createdAt).getTime()) / 1000;
        if (timeDiffInSeconds < 60) {
            const waitTime = Math.ceil(60 - timeDiffInSeconds);
            throw new AppError(`Please wait ${waitTime} seconds before requesting a new OTP!`, 429, "AUTH_OTP_RATE_LIMITED", { waitSeconds: waitTime });
        }
    }

    await OTP.deleteMany({ userId: user._id, type: "REGISTER" })

    const otp = generateOTP()
    const expAt = new Date(Date.now() + 5 * 60 * 1000)
    await OTP.create({
        userId: user._id,
        otp: otp,
        type: "REGISTER",
        expiresAt: expAt
    })

    await sendOTPEmail(email, otp)
}

const handleForgetPassword = async (email: string) => {
    const user = await User.findOne({ email })
    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status !== "ACTIVE") {
        throw new AppError("Account is not active or has been blocked!!", 400, "AUTH_ACCOUNT_INACTIVE");
    }

    const recentOTP = await OTP.findOne({ userId: user._id, type: "RESET_PASSWORD" }).sort({ createdAt: -1 })
    if (recentOTP) {
        const timeDiffInSeconds = (Date.now() - new Date(recentOTP.createdAt).getTime()) / 1000;
        if (timeDiffInSeconds < 60) {
            const waitTime = Math.ceil(60 - timeDiffInSeconds);
            throw new AppError(`Please wait ${waitTime} seconds before requesting a new OTP!`, 429, "AUTH_OTP_RATE_LIMITED", { waitSeconds: waitTime });
        }
    }

    await OTP.deleteMany({
        userId: user._id,
        type: "RESET_PASSWORD"
    })

    const otp = generateOTP()
    const expAt = new Date(Date.now() + 5 * 60 * 1000)
    await OTP.create({
        userId: user._id,
        otp: otp,
        type: "RESET_PASSWORD",
        expiresAt: expAt
    })

    await sendOTPEmail(email, otp)
}

const handleResetPassword = async (email: string, otp: string, password: string) => {
    const user = await User.findOne({ email })
    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status !== "ACTIVE") {
        throw new AppError("Account is not active or has been blocked!!", 400, "AUTH_ACCOUNT_INACTIVE");
    }

    const myOTP = await OTP.findOne({
        userId: user._id,
        type: "RESET_PASSWORD"
    })

    if (!myOTP || myOTP.otp !== otp) {
        await registerFailedOTPAttempt(myOTP)
        throw new AppError("Invalid OTP!", 400, "AUTH_INVALID_OTP")
    }

    if (myOTP.expiresAt < new Date()) {
        await OTP.deleteOne({ _id: myOTP._id })
        throw new AppError("OTP expired!", 400, "AUTH_OTP_EXPIRED")
    }

    const hashPass = await hashPassword(password)

    const session = await mongoose.startSession()
    try {
        await session.withTransaction(async () => {
            await User.updateOne({ _id: user._id }, { password: hashPass }, { session })
            await OTP.deleteOne({ _id: myOTP._id }, { session })
        })
    }
    finally {
        await session.endSession()
    }
}

const handleChangePassword = async (userId: string, oldPassword: string, newPassword: string) => {
    const user = await User.findById(userId)

    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status !== "ACTIVE") {
        throw new AppError("Only active accounts can change password!", 403, "AUTH_ACCOUNT_INACTIVE")
    }

    if (oldPassword === newPassword) {
        throw new AppError("New password must be different from old password!", 400, "AUTH_PASSWORD_REUSE")
    }

    if (newPassword.length < 6) {
        throw new AppError("Password must contain at least 6 characters!", 400, "AUTH_INVALID_PASSWORD")
    }

    const comparePass = await comparePassword(oldPassword, user?.password)

    if (!comparePass) {
        throw new AppError("Old password is incorrect!", 400, "AUTH_INVALID_OLD_PASSWORD")
    }

    user.password = await hashPassword(newPassword)
    await user.save()
}

const handleLogout = async (refreshToken?: string) => {
    if (!refreshToken) {
        return true
    }

    const storedToken = await RefreshToken.findOne({ tokenHash: hashRefreshToken(refreshToken) }).select("familyId").lean()

    if (!storedToken) {
        return true
    }

    await revokeTokenFamily(storedToken.familyId)

    return true
}

const handleGetMe = async (id: string) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError("Invalid ID format!", 400, "AUTH_INVALID_USER_ID")
    }

    const data = await User
        .findById(id)
        .select("-password -__v")
        .populate("roleId", "name")
        .lean()

    return data
}

const handleDeleteUser = async (userId: string) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "AUTH_INVALID_USER_ID")
    }

    const user = await User.findById(userId)

    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status === "DELETED") {
        throw new AppError("User has already been deleted!", 400, "AUTH_USER_ALREADY_DELETED")
    }

    user.status = "DELETED"
    await user.save()
    await OTP.deleteMany({ userId: user._id })

    await RefreshToken.updateMany(
        { userId: user._id, revokedAt: null },
        { $set: { revokedAt: new Date() } }
    )

    return {
        userId: user._id,
        status: user.status
    }
}

const handleUpdateUserStatus = async (userId: string, status: string) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "AUTH_INVALID_USER_ID")
    }

    if (!["ACTIVE", "INACTIVE", "BLOCKED"].includes(status)) {
        throw new AppError("Invalid status!", 400, "AUTH_INVALID_STATUS")
    }

    const user = await User.findById(userId)

    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status === "DELETED") {
        throw new AppError("User has been deleted, restore the user first!", 400, "AUTH_USER_DELETED")
    }

    if (user.status === status) {
        throw new AppError(`User is already ${status.toLowerCase()}!`, 400, "AUTH_USER_STATUS_UNCHANGED")
    }

    user.status = status as "ACTIVE" | "INACTIVE" | "BLOCKED"

    await user.save()

    return user
}

const handleRestoreUser = async (userId: string) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw new AppError("Invalid ID format!", 400, "AUTH_INVALID_USER_ID")
    }

    const user = await User.findById(userId)

    if (!user) {
        throw new AppError("User not found!", 404, "AUTH_USER_NOT_FOUND")
    }

    if (user.status !== "DELETED") {
        throw new AppError("User has not been deleted!", 400, "AUTH_USER_NOT_DELETED")
    }

    user.status = "ACTIVE"

    await user.save()

    return user
}

export { handleGetMe, handleLogin, handleRefreshToken, handleCustomerRegister, handleOwnerRegister, handleVerifyOTP, handleResendOTP, handleForgetPassword, handleResetPassword, handleChangePassword, handleLogout, handleDeleteUser, handleUpdateUserStatus, handleRestoreUser }
