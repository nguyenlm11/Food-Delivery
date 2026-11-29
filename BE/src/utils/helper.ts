import bcrypt from "bcrypt"
import crypto from "crypto"

//Hash mật khẩu
export const hashPassword = async (password: string): Promise<string> => {
    return bcrypt.hash(password, 10);
}

//So sánh mật khẩu
export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
    return bcrypt.compare(password, hashedPassword);
}

//Tạo mật khẩu ngẫu nhiên
export const generatePassword = (length: number = 8): string => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const bytes = crypto.randomBytes(length);
    let password = "";

    for (let i = 0; i < length; i++) {
        password += chars[bytes[i] % chars.length];
    }

    return password;
}

//Tạo OTP
export const generateOTP = (): string => {
    return crypto.randomInt(100000, 1000000).toString();
}

//Hash refresh token để lưu trong DB mà không cần plaintext
export const hashRefreshToken = (token: string): string => {
    return crypto.createHash("sha256").update(token).digest("hex");
}

//Tạo email
export const generateRestaurantEmail = (restaurantName: string): string => {
    const shortName = restaurantName
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .map(word => word[0])
        .join("")
        .slice(0, 3)

    const randomNumber = Math.floor(1000 + Math.random() * 9000)

    return `${shortName}${randomNumber}@fooddelivery.com`
}

//Làm tròn tiền VND về bội số 100 đồng
export const roundAmount = (value: number) => {
    if (!Number.isFinite(value)) {
        return 0
    }

    return Math.round(value / 100) * 100
}

//Gross-up giá sàn: giá khách trả để quán nhận đúng originalPrice sau hoa hồng
export const calculatePlatformPrice = (originalPrice: number, commissionRate: number): number => {
    const rate = Math.min(99, Math.max(0, commissionRate ?? 0))
    return roundAmount(originalPrice / (1 - rate / 100))
}

//Giá sàn của option. Option tạo trước khi có field platformPrice thì tính lại từ priceAdjustment.
export const getOptionPlatformPrice = (option: any, commissionRate: number): number => {
    const platformPrice = option?.platformPrice
    const priceAdjustment = roundAmount(option?.priceAdjustment ?? 0)

    if (typeof platformPrice === "number" && Number.isFinite(platformPrice) && (platformPrice > 0 || priceAdjustment === 0)) {
        return platformPrice
    }

    return calculatePlatformPrice(priceAdjustment, commissionRate)
}
