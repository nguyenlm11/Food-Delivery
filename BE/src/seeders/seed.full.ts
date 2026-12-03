import "dotenv/config"
import mongoose from "mongoose"
import dns from "dns"
import crypto from "crypto"
import { hashPassword, roundAmount, calculatePlatformPrice } from "../utils/helper"
import { Role } from "../models/role.model"
import { Category } from "../models/category.model"
import { User } from "../models/user.model"
import { Owner } from "../models/owner.model"
import { Restaurant, RestaurantCategory, RestaurantSettlement } from "../models/restaurant.model"
import { Menu } from "../models/menu.model"
import { Food } from "../models/food.model"
import { ModifierGroup, ModifierOption, FoodModifierGroup } from "../models/modifier.model"
import { Voucher, VoucherUsage } from "../models/voucher.model"
import { ShipFee } from "../models/shipfee.model"
import { Address } from "../models/address.model"
import { Wallet, WalletTransaction } from "../models/wallet.model"
import { Driver, DriverEarning } from "../models/driver.model"
import { Order, OrderItem, OrderItemOption } from "../models/order.model"

dns.setServers(["8.8.8.8", "8.8.4.4"])

const SEED_PASSWORD = "123456"
const DEFAULT_SEED_URL = "mongodb://127.0.0.1:27017/food_delivery_seed"

const image = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`

// ─────────────────────────────────────────────
// Roles
// ─────────────────────────────────────────────
const roleNames = ["ADMIN", "OWNER", "RESTAURANT", "DRIVER", "CUSTOMER"]

// ─────────────────────────────────────────────
// Users
// ─────────────────────────────────────────────
interface SeedUser {
    key: string
    fullname: string
    email: string
    phone: string
    birthday: string
    address: string
    avatar?: string
    status?: "ACTIVE" | "PENDING" | "INACTIVE" | "BLOCKED"
    role: string
}

const adminUsers: SeedUser[] = [
    { key: "admin01", fullname: "Huỳnh Đức Anh", email: "admin01.fooddelivery@gmail.com", phone: "0903123456", birthday: "1988-02-14", address: "114 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh", role: "ADMIN" },
    { key: "admin02", fullname: "Lê Ngọc Bích", email: "admin02.fooddelivery@gmail.com", phone: "0908123456", birthday: "1991-07-23", address: "27 Phạm Ngũ Lão, Quận 1, TP. Hồ Chí Minh", role: "ADMIN" }
]

const ownerUsers: SeedUser[] = [
    { key: "chuQuanHongNhung", fullname: "Lê Thị Hồng Nhung", email: "lehongnhung.chuquan@gmail.com", phone: "0912345678", birthday: "1985-05-09", address: "158 Lý Thường Kiệt, Quận 5, TP. Hồ Chí Minh", role: "OWNER" },
    { key: "chuQuanQuocViet", fullname: "Phạm Quốc Việt", email: "phamquocviet.chuquan@gmail.com", phone: "0923456789", birthday: "1979-11-30", address: "42 Nguyễn Văn Trỗi, Phường 17, Quận Phú Nhuận, TP. Hồ Chí Minh", role: "OWNER" },
    { key: "chuQuanMaiAnh", fullname: "Vũ Thị Mai Anh", email: "vuthimaihanh.chuquan@gmail.com", phone: "0934567891", birthday: "1993-03-17", address: "206 Hùng Vương, Quận Hải Châu, Đà Nẵng", role: "OWNER" }
]

const restaurantUsers: SeedUser[] = [
    { key: "phoHaNoi", fullname: "Quán Phở Hà Nội", email: "phohanoi.hanoi@gmail.com", phone: "0902123456", birthday: "1987-06-01", address: "12 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh", role: "RESTAURANT" },
    { key: "bunChaHaNoi", fullname: "Quán Bún Chả Hà Nội", email: "buncha.hanoi@gmail.com", phone: "0903123457", birthday: "1990-09-12", address: "45 Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh", role: "RESTAURANT" },
    { key: "congCaPhe", fullname: "Cộng Cà Phê", email: "congcaphe.hcm@gmail.com", phone: "0904123458", birthday: "1986-12-25", address: "88 Lê Lợi, Quận 1, TP. Hồ Chí Minh", role: "RESTAURANT" },
    { key: "bunThitNuong", fullname: "Quán Bún Thịt Nướng", email: "bunthitnuong.hcm@gmail.com", phone: "0905123459", birthday: "1992-04-08", address: "203 Trần Hưng Đạo, Quận 1, TP. Hồ Chí Minh", role: "RESTAURANT" }
]

const customerUsers: SeedUser[] = [
    { key: "khachThanhHa", fullname: "Nguyễn Thanh Hà", email: "nguyenthanhha1998@gmail.com", phone: "0910123456", birthday: "1998-08-19", address: "21 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh", role: "CUSTOMER" },
    { key: "khachMinhKhoa", fullname: "Đặng Minh Khoa", email: "dangminhkhoa1995@gmail.com", phone: "0911223457", birthday: "1995-01-22", address: "156 Hai Bà Trưng, Quận 3, TP. Hồ Chí Minh", role: "CUSTOMER" },
    { key: "khachThuTrang", fullname: "Bùi Thu Trang", email: "buithutrang2000@gmail.com", phone: "0912234568", birthday: "2000-10-05", address: "72 Cách Mạng Tháng 8, Quận 10, TP. Hồ Chí Minh", role: "CUSTOMER" },
    { key: "khachGiaBao", fullname: "Hoàng Gia Bảo", email: "hoanggiabao1997@gmail.com", phone: "0913234569", birthday: "1997-02-28", address: "310 Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh", role: "CUSTOMER" },
    { key: "khachThuyLinh", fullname: "Đỗ Thuỳ Linh", email: "dothuylinh1999@gmail.com", phone: "0914245670", birthday: "1999-06-11", address: "54 Trần Phú, Quận 5, TP. Hồ Chí Minh", role: "CUSTOMER" }
]

const driverUsers: SeedUser[] = [
    { key: "taiXeMinhKhoa", fullname: "Trần Minh Khoa", email: "tranminhkhoa.taixe@gmail.com", phone: "0920123456", birthday: "1994-04-11", address: "18 Lý Thường Kiệt, Quận 1, TP. Hồ Chí Minh", role: "DRIVER" },
    { key: "taiXeQuangVinh", fullname: "Lê Quang Vinh", email: "lequangvinh.taixe@gmail.com", phone: "0921223457", birthday: "1991-08-24", address: "97 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh", role: "DRIVER" },
    { key: "taiXeMaiAnh", fullname: "Ngô Thị Mai Anh", email: "ngothimaianh.taixe@gmail.com", phone: "0922234568", birthday: "1996-12-03", address: "44 Cách Mạng Tháng 8, Quận 10, TP. Hồ Chí Minh", role: "DRIVER" },
    { key: "taiXeHuuLong", fullname: "Đặng Hữu Long", email: "danghuulong.taixe@gmail.com", phone: "0923234569", birthday: "1989-09-16", address: "130 Bạch Đằng, Quận 5, TP. Hồ Chí Minh", role: "DRIVER" },
    { key: "taiXeThanhLong", fullname: "Võ Thành Long", email: "vothanhlong.taixe@gmail.com", phone: "0924235671", birthday: "1993-05-27", address: "65 Phạm Ngũ Lão, Quận 5, TP. Hồ Chí Minh", role: "DRIVER" }
]

const allUsers = [...adminUsers, ...ownerUsers, ...restaurantUsers, ...customerUsers, ...driverUsers]

// ─────────────────────────────────────────────
// Owners
// ─────────────────────────────────────────────
const ownerProfiles = [
    { userKey: "chuQuanHongNhung", citizenId: "079088001234", taxCode: "0312345678", bankName: "Vietcombank", accountNumber: "0123456789", accountHolder: "LE THI HONG NHUNG" },
    { userKey: "chuQuanQuocViet", citizenId: "079088005678", taxCode: "0323456789", bankName: "Techcombank", accountNumber: "0123456799", accountHolder: "PHAM QUOC VIET" },
    { userKey: "chuQuanMaiAnh", citizenId: "079088009012", taxCode: "0334567890", bankName: "MB Bank", accountNumber: "0123456899", accountHolder: "VU THI MAI ANH" }
]

// ─────────────────────────────────────────────
// Restaurants
// ─────────────────────────────────────────────
interface SeedRestaurant {
    key: string
    ownerKey: string
    userKey: string
    name: string
    description: string
    phone: string
    address: string
    latitude: number
    longitude: number
    openTime: string
    closeTime: string
    commissionRate: number
    logoImage: string
    coverImage: string
    categorySlugs: string[]
    status: "ACTIVE" | "INACTIVE" | "CLOSED"
}

const restaurants: SeedRestaurant[] = [
    {
        key: "rest01",
        ownerKey: "chuQuanHongNhung",
        userKey: "phoHaNoi",
        name: "Phở Hà Nội",
        description: "Phở bò truyền thống pha lều hai sào từ 1995, nước dùng ninh suốt 12 tiếng.",
        phone: "0922000001",
        address: "12 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh",
        latitude: 10.7786,
        longitude: 106.7018,
        openTime: "06:00",
        closeTime: "22:00",
        commissionRate: 20,
        logoImage: image("photo-1590301157890-4810ed352733"),
        coverImage: image("photo-1559314809-0d155014e29e"),
        categorySlugs: ["pho", "mon-viet"],
        status: "ACTIVE"
    },
    {
        key: "rest02",
        ownerKey: "chuQuanHongNhung",
        userKey: "bunChaHaNoi",
        name: "Bún Chả Hà Nội",
        description: "Bún chả cá nhất thành Hà Nội với nước mắm pha gừng và than quế đặc trưng.",
        phone: "0922000002",
        address: "45 Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh",
        latitude: 10.7602,
        longitude: 106.6842,
        openTime: "06:30",
        closeTime: "21:30",
        commissionRate: 18,
        logoImage: image("photo-1555126634-323283e090fa"),
        coverImage: image("photo-1580554530778-ca36943938b2"),
        categorySlugs: ["mon-viet", "pho"],
        status: "ACTIVE"
    },
    {
        key: "rest03",
        ownerKey: "chuQuanQuocViet",
        userKey: "congCaPhe",
        name: "Cộng Cà Phê",
        description: "Quán cà phê truyền thống phong cách Hà Nội, nổi tiếng với cà phê trứng và bạc xỉu.",
        phone: "0922000003",
        address: "88 Lê Lợi, Quận 1, TP. Hồ Chí Minh",
        latitude: 10.7766,
        longitude: 106.7039,
        openTime: "07:00",
        closeTime: "22:00",
        commissionRate: 22,
        logoImage: image("photo-1495474472287-4d71bcdd2085"),
        coverImage: image("photo-1447933601403-0c6688de566e"),
        categorySlugs: ["ca-phe", "do-uong", "trang-mieng"],
        status: "ACTIVE"
    },
    {
        key: "rest04",
        ownerKey: "chuQuanQuocViet",
        userKey: "bunThitNuong",
        name: "Bún Thịt Nướng",
        description: "Bún thịt nướng que nướng than và nước mắm chua cay, ăn kèm bánh hỏi và xà lách.",
        phone: "0922000004",
        address: "203 Trần Hưng Đạo, Quận 1, TP. Hồ Chí Minh",
        latitude: 10.7698,
        longitude: 106.6902,
        openTime: "10:00",
        closeTime: "21:00",
        commissionRate: 20,
        logoImage: image("photo-1559314809-0d155014e29e"),
        coverImage: image("photo-1590301157890-4810ed352733"),
        categorySlugs: ["mon-viet", "do-an-nhanh"],
        status: "ACTIVE"
    }
]

// ─────────────────────────────────────────────
// Menus + Foods + Modifier groups
// ─────────────────────────────────────────────
interface SeedFood {
    name: string
    description: string
    originalPrice: number
    image: string
    modifierGroupKeys: string[]
}

interface SeedMenu {
    key: string
    name: string
    description: string
    foods: SeedFood[]
}

interface SeedModifierGroup {
    key: string
    name: string
    minSelect: number
    maxSelect: number
    options: { name: string; priceAdjustment: number }[]
}

const modifierGroups: SeedModifierGroup[] = [
    {
        key: "grp-size",
        name: "Khẩu phần",
        minSelect: 1,
        maxSelect: 1,
        options: [
            { name: "Phần vừa", priceAdjustment: 0 },
            { name: "Phần lớn", priceAdjustment: 15000 },
            { name: "Phần đặc biệt", priceAdjustment: 25000 }
        ]
    },
    {
        key: "grp-topping",
        name: "Topping",
        minSelect: 0,
        maxSelect: 3,
        options: [
            { name: "Trứng lòng đào", priceAdjustment: 5000 },
            { name: "Gà chiên giòn", priceAdjustment: 12000 },
            { name: "Nấm hương", priceAdjustment: 8000 },
            { name: "Bò viên", priceAdjustment: 15000 }
        ]
    },
    {
        key: "grp-drink",
        name: "Đồ uống đi kèm",
        minSelect: 0,
        maxSelect: 1,
        options: [
            { name: "Nước lọc", priceAdjustment: 0 },
            { name: "Trà đá", priceAdjustment: 10000 },
            { name: "Coca", priceAdjustment: 15000 }
        ]
    },
    {
        key: "grp-milk",
        name: "Lựa chọn sữa",
        minSelect: 1,
        maxSelect: 1,
        options: [
            { name: "Sữa đen đá", priceAdjustment: 0 },
            { name: "Sữa trà đá", priceAdjustment: 3000 },
            { name: "Sữa dừa", priceAdjustment: 5000 }
        ]
    }
]

const menus: Record<string, SeedMenu[]> = {
    rest01: [
        {
            key: "menu01",
            name: "Phở chính",
            description: "Các loại phở truyền thống trong menu",
            foods: [
                { name: "Phở bò tái", description: "Phở bò tái mềm, nước dùng trong veo", originalPrice: 65000, image: image("photo-1582878826629-29b7ad1cdc43"), modifierGroupKeys: ["grp-size", "grp-topping", "grp-drink"] },
                { name: "Phở bò chín", description: "Phở bò nạm chín với nạm thơm ngon", originalPrice: 65000, image: image("photo-1569058242253-92a9c755a0ec"), modifierGroupKeys: ["grp-size", "grp-topping"] },
                { name: "Phở gà", description: "Phở gà ta thơm ngon, thịt gà mềm", originalPrice: 60000, image: image("photo-1569058242253-92a9c755a0ec"), modifierGroupKeys: ["grp-size", "grp-topping"] },
                { name: "Phở bò viên", description: "Phở bò viên nổi tiếng với viên bò to", originalPrice: 70000, image: image("photo-1590301157890-4810ed352733"), modifierGroupKeys: ["grp-size", "grp-topping"] }
            ]
        },
        {
            key: "menu02",
            name: "Ăn kèm",
            description: "Các món ăn kèm để bổ sung",
            foods: [
                { name: "Quẩy bì", description: "Quẩy bì giòn tan, dùng chấm nước mắm", originalPrice: 25000, image: image("photo-1625944525533-473f1a3d54e7"), modifierGroupKeys: [] },
                { name: "Gỏi gà", description: "Gỏi gà trộn mắm tắm", originalPrice: 55000, image: image("photo-1626082927389-6cd097cdc6ec"), modifierGroupKeys: [] },
                { name: "Xôi xào", description: "Xôi xào hành béo đặc trưng miền Bắc", originalPrice: 35000, image: image("photo-1512058564366-18510be2db19"), modifierGroupKeys: [] }
            ]
        }
    ],
    rest02: [
        {
            key: "menu03",
            name: "Bún chả",
            description: "Bún chả các kiểu",
            foods: [
                { name: "Bún chả tái", description: "Bún chả tái với nước mắm pha gừng", originalPrice: 55000, image: image("photo-1555126634-323283e090fa"), modifierGroupKeys: ["grp-size", "grp-topping", "grp-drink"] },
                { name: "Bún chả nướng", description: "Bún chả nướng thơm lừng", originalPrice: 60000, image: image("photo-1580554530778-ca36943938b2"), modifierGroupKeys: ["grp-size", "grp-topping"] },
                { name: "Bún chả cuốn", description: "Bún chả cuốn bánh tráng", originalPrice: 45000, image: image("photo-1590301157890-4810ed352733"), modifierGroupKeys: [] }
            ]
        },
        {
            key: "menu04",
            name: "Món bổ sung",
            description: "Món ăn kèm và nước",
            foods: [
                { name: "Nem chua rán", description: "Nem chua rán giòn, chấm mắm tôm", originalPrice: 45000, image: image("photo-1626082927389-6cd097cdc6ec"), modifierGroupKeys: [] },
                { name: "Chè đậu xanh", description: "Chè đậu xanh nấu nhừ nhiều đường", originalPrice: 15000, image: image("photo-1498837167922-ddd27525d352"), modifierGroupKeys: [] }
            ]
        }
    ],
    rest03: [
        {
            key: "menu05",
            name: "Cà phê",
            description: "Cà phê truyền thống",
            foods: [
                { name: "Cà phê trứng", description: "Cà phê trứng đậm đà, lớp bọt béo", originalPrice: 45000, image: image("photo-1495474472287-4d71bcdd2085"), modifierGroupKeys: ["grp-milk"] },
                { name: "Bạc xỉu", description: "Bạc xỉu đen đậm thơm", originalPrice: 35000, image: image("photo-1447933601403-0c6688de566e"), modifierGroupKeys: ["grp-milk"] },
                { name: "Cà phê sữa đá", description: "Cà phê sữa đá quen thuộc", originalPrice: 32000, image: image("photo-1461023058943-07fcbe16d735"), modifierGroupKeys: ["grp-milk", "grp-drink"] }
            ]
        },
        {
            key: "menu06",
            name: "Bánh ngọt",
            description: "Bánh ngọt trong ngày",
            foods: [
                { name: "Bánh mì chà bông", description: "Bánh mì chà bông nướng trong lò đá", originalPrice: 39000, image: image("photo-1509440159596-0249088772ff"), modifierGroupKeys: [] },
                { name: "Tiramisu", description: "Tiramisu kem mascarpone và espresso", originalPrice: 55000, image: image("photo-1571877227200-a0d98ea607e9"), modifierGroupKeys: [] },
                { name: "Croissant bơ", description: "Croissant bơ Pháp giòn xốp", originalPrice: 30000, image: image("photo-1555507036-ab1f4038808a"), modifierGroupKeys: [] }
            ]
        }
    ],
    rest04: [
        {
            key: "menu07",
            name: "Bún thịt nướng",
            description: "Bún thịt nướng các kiểu",
            foods: [
                { name: "Bún thịt nướng đặc biệt", description: "Bún thịt nướng que nướng than, đầy đủ topping", originalPrice: 68000, image: image("photo-1559314809-0d155014e29e"), modifierGroupKeys: ["grp-size", "grp-topping", "grp-drink"] },
                { name: "Bún thịt nướng chín", description: "Bún thịt nướng thái dày, nước mắm chua cay", originalPrice: 58000, image: image("photo-1580554530778-ca36943938b2"), modifierGroupKeys: ["grp-size", "grp-topping"] },
                { name: "Bún bò xào", description: "Bún bò xào hành thơm", originalPrice: 52000, image: image("photo-1512058564366-18510be2db19"), modifierGroupKeys: ["grp-size"] }
            ]
        },
        {
            key: "menu08",
            name: "Món ăn kèm",
            description: "Món ăn kèm",
            foods: [
                { name: "Bánh hỏi cuốn thịt", description: "Bánh hỏi cuốn thịt nướng và rau", originalPrice: 32000, image: image("photo-1590301157890-4810ed352733"), modifierGroupKeys: [] },
                { name: "Xà lách trộn mè tôm", description: "Xà lách trộn mè tôm cay", originalPrice: 38000, image: image("photo-1540420773420-3366772f4999"), modifierGroupKeys: [] },
                { name: "Trà đá chanh", description: "Trà đá chanh giải nhiệt", originalPrice: 15000, image: image("photo-1556679343-c7306c1976bc"), modifierGroupKeys: [] }
            ]
        }
    ]
}

// ─────────────────────────────────────────────
// Driver profiles
// ─────────────────────────────────────────────
const driverProfiles = [
    { userKey: "taiXeMinhKhoa", citizenId: "079088101234", driverLicenseId: "012345678901", vehicleModel: "Honda Wave Alpha 2023", vehicleRegistrationId: "59A164567", licensePlate: "59-H1 234.56", bankName: "Vietcombank", accountNumber: "0112233445", accountHolder: "TRAN MINH KHOA" },
    { userKey: "taiXeQuangVinh", citizenId: "079088105678", driverLicenseId: "012345678912", vehicleModel: "Yamaha Jupiter 2022", vehicleRegistrationId: "59B165678", licensePlate: "59-H1 345.67", bankName: "Techcombank", accountNumber: "0112233456", accountHolder: "LE QUANG VINH" },
    { userKey: "taiXeMaiAnh", citizenId: "079088109012", driverLicenseId: "012345678923", vehicleModel: "Honda Lead 2024", vehicleRegistrationId: "51H166789", licensePlate: "51-H2 456.78", bankName: "MB Bank", accountNumber: "0112233467", accountHolder: "NGO THI MAI ANH" },
    { userKey: "taiXeHuuLong", citizenId: "079088109345", driverLicenseId: "012345678934", vehicleModel: "Suzuki Address 2021", vehicleRegistrationId: "51H167890", licensePlate: "51-H2 567.89", bankName: "VPBank", accountNumber: "0112233478", accountHolder: "DANG HUU LONG" },
    { userKey: "taiXeThanhLong", citizenId: "079088109678", driverLicenseId: "012345678945", vehicleModel: "Piaggio Liberty 2023", vehicleRegistrationId: "59H168901", licensePlate: "59-H2 678.90", bankName: "ACB Bank", accountNumber: "0112233489", accountHolder: "VO THANH LONG" }
]

// ─────────────────────────────────────────────
// Customer addresses
// ─────────────────────────────────────────────
const customerAddresses = [
    { userKey: "khachThanhHa", label: "HOME", recipientName: "Nguyễn Thanh Hà", recipientPhone: "0910123456", addressLine: "21 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh", latitude: 10.7756, longitude: 106.7020, isDefault: true },
    { userKey: "khachThanhHa", label: "OFFICE", recipientName: "Nguyễn Thanh Hà", recipientPhone: "0910123456", addressLine: "75 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh", latitude: 10.7810, longitude: 106.6996, isDefault: false },
    { userKey: "khachMinhKhoa", label: "HOME", recipientName: "Đặng Minh Khoa", recipientPhone: "0911223457", addressLine: "156 Hai Bà Trưng, Quận 3, TP. Hồ Chí Minh", latitude: 10.7790, longitude: 106.6840, isDefault: true },
    { userKey: "khachMinhKhoa", label: "OFFICE", recipientName: "Đặng Minh Khoa", recipientPhone: "0911223457", addressLine: "1 Đinh Tiên Hoàng, Quận 1, TP. Hồ Chí Minh", latitude: 10.7910, longitude: 106.6960, isDefault: false },
    { userKey: "khachThuTrang", label: "HOME", recipientName: "Bùi Thu Trang", recipientPhone: "0912234568", addressLine: "72 Cách Mạng Tháng 8, Quận 10, TP. Hồ Chí Minh", latitude: 10.7720, longitude: 106.6740, isDefault: true },
    { userKey: "khachGiaBao", label: "HOME", recipientName: "Hoàng Gia Bảo", recipientPhone: "0913234569", addressLine: "310 Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh", latitude: 10.7590, longitude: 106.6860, isDefault: true },
    { userKey: "khachThuyLinh", label: "HOME", recipientName: "Đỗ Thuỳ Linh", recipientPhone: "0914245670", addressLine: "54 Trần Phú, Quận 5, TP. Hồ Chí Minh", latitude: 10.7620, longitude: 106.6900, isDefault: true },
    { userKey: "khachThuyLinh", label: "OFFICE", recipientName: "Đỗ Thuỳ Linh", recipientPhone: "0914245670", addressLine: "268 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh", latitude: 10.7790, longitude: 106.6990, isDefault: false }
]

// ─────────────────────────────────────────────
// Ship fees
// ─────────────────────────────────────────────
const shipFees = [
    { ruleType: "BASE_FEE", name: "Phí giao hàng cơ bản", baseFee: 15000, perKmFee: 5000, multiplier: 1.0, startTime: null, endTime: null, specialDate: null, status: "ACTIVE" },
    { ruleType: "PEAK_HOUR", name: "Giờ cao điểm trưa", baseFee: 0, perKmFee: 0, multiplier: 1.3, startTime: "11:00", endTime: "13:00", specialDate: null, status: "ACTIVE" },
    { ruleType: "PEAK_HOUR", name: "Giờ cao điểm tối", baseFee: 0, perKmFee: 0, multiplier: 1.2, startTime: "18:00", endTime: "20:00", specialDate: null, status: "ACTIVE" },
    { ruleType: "WEEKEND", name: "Cuối tuần", baseFee: 0, perKmFee: 0, multiplier: 1.15, startTime: null, endTime: null, specialDate: null, status: "ACTIVE" },
    { ruleType: "HOLIDAY", name: "Lễ Tết Nguyên Đán", baseFee: 0, perKmFee: 0, multiplier: 1.25, startTime: null, endTime: null, specialDate: "01-01", status: "ACTIVE" },
    { ruleType: "WEATHER", name: "Trời mưa lớn", baseFee: 0, perKmFee: 0, multiplier: 1.4, startTime: null, endTime: null, specialDate: null, status: "INACTIVE" }
]

const categorySeed = [
    { name: "Pizza", slug: "pizza", iconImage: "/images/pizza.png" },
    { name: "Burger", slug: "burger", iconImage: "/images/burger.png" },
    { name: "Cơm", slug: "com", iconImage: "/images/rice.png" },
    { name: "Mì", slug: "mi", iconImage: "/images/noodles.png" },
    { name: "Phở", slug: "pho", iconImage: "/images/pho.png" },
    { name: "Món Việt", slug: "mon-viet", iconImage: "/images/rice.png" },
    { name: "Đồ ăn nhanh", slug: "do-an-nhanh", iconImage: "/images/burger.png" },
    { name: "Gà rán", slug: "ga-ran", iconImage: "/images/burger.png" },
    { name: "BBQ", slug: "bbq", iconImage: "/images/burger.png" },
    { name: "Sushi", slug: "sushi", iconImage: "/images/noodles.png" },
    { name: "Đồ chay", slug: "do-chay", iconImage: "/images/rice.png" },
    { name: "Đồ uống", slug: "do-uong", iconImage: "/images/noodles.png" },
    { name: "Trà sữa", slug: "tra-sua", iconImage: "/images/noodles.png" },
    { name: "Cà phê", slug: "ca-phe", iconImage: "/images/noodles.png" },
    { name: "Tráng miệng", slug: "trang-mieng", iconImage: "/images/pizza.png" }
]

// ─────────────────────────────────────────────
// Vouchers
// ─────────────────────────────────────────────
const voucherSeed = [
    {
        name: "Giảm 20% đơn đầu tiên",
        description: "Ưu đãi chào mừng khách hàng mới, giảm trực tiếp 20% giá trị món ăn.",
        code: "FOODIE20",
        typeVoucher: "SYSTEM",
        type: "FOOD",
        typeDiscount: "PERCENT",
        discountValue: 20,
        maxDiscount: 50000,
        minPrice: 50000,
        startDate: "2024-01-01",
        endDate: "2030-12-31",
        startTime: "00:00",
        endTime: "23:59",
        maxQuantity: 10000,
        usedQuantity: 0,
        status: "ACTIVE",
        restaurantId: null
    },
    {
        name: "Giảm 30k phí giao hàng",
        description: "Giảm 30.000đ phí giao hàng cho đơn hàng từ 200.000đ.",
        code: "FREESHIP30",
        typeVoucher: "SYSTEM",
        type: "SHIP",
        typeDiscount: "AMOUNT",
        discountValue: 30000,
        maxDiscount: null,
        minPrice: 200000,
        startDate: "2024-01-01",
        endDate: "2030-12-31",
        startTime: "00:00",
        endTime: "23:59",
        maxQuantity: 20000,
        usedQuantity: 0,
        status: "ACTIVE",
        restaurantId: null
    },
    {
        name: "Giảm 15% món Phở Hà Nội",
        description: "Ưu đãi riêng cho thực đơn Phở Hà Nội, giảm 15% trên giá món ăn.",
        code: "PHOHA15",
        typeVoucher: "RESTAURANT",
        type: "FOOD",
        typeDiscount: "PERCENT",
        discountValue: 15,
        maxDiscount: 40000,
        minPrice: 80000,
        startDate: "2024-01-01",
        endDate: "2030-12-31",
        startTime: "00:00",
        endTime: "23:59",
        maxQuantity: 5000,
        usedQuantity: 0,
        status: "ACTIVE",
        restaurantId: null
    },
    {
        name: "Giảm 25k đơn Bún Chả",
        description: "Giảm 25.000đ cho đơn từ Bún Chả Hà Nội.",
        code: "BUNCHA25",
        typeVoucher: "RESTAURANT",
        type: "FOOD",
        typeDiscount: "AMOUNT",
        discountValue: 25000,
        maxDiscount: null,
        minPrice: 50000,
        startDate: "2024-01-01",
        endDate: "2030-12-31",
        startTime: "00:00",
        endTime: "23:59",
        maxQuantity: 3000,
        usedQuantity: 0,
        status: "ACTIVE",
        restaurantId: null
    },
    {
        name: "Mua 2 tặng 1 ly cà phê",
        description: "Ưu đãi cho khách thân quen của Cộng Cà Phê.",
        code: "COFFE2X",
        typeVoucher: "RESTAURANT",
        type: "FOOD",
        typeDiscount: "PERCENT",
        discountValue: 33,
        maxDiscount: 30000,
        minPrice: 90000,
        startDate: "2024-01-01",
        endDate: "2030-12-31",
        startTime: "00:00",
        endTime: "23:59",
        maxQuantity: 2000,
        usedQuantity: 0,
        status: "INACTIVE",
        restaurantId: null
    }
]

// ─────────────────────────────────────────────
// Orders
// ─────────────────────────────────────────────
interface SeedOrderItem {
    foodName: string
    quantity: number
    // Tên option tùy chọn (đúng như trong ModifierOption), giá lấy từ DB
    optionNames: string[]
}

interface SeedOrder {
    customerKey: string
    restaurantKey: string
    driverKey: string | null
    items: SeedOrderItem[]
    status: "PENDING" | "CONFIRMED" | "DELIVERING" | "DELIVERED" | "CANCELLED"
    paymentMethod: "WALLET" | "CASH"
    paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED"
    voucherCode: string | null
    // Ai chịu phần giảm giá: null = không có voucher
    voucherBorneBy: "RESTAURANT" | "SYSTEM" | null
    discountAmount: number
    shipFee: number
    tipAmount: number
    note: string
    cancelledReason: string
    daysAgo: number
    hoursAgo: number
}

const orderSeed: SeedOrder[] = [
    {
        customerKey: "khachThanhHa", restaurantKey: "rest01", driverKey: "taiXeMinhKhoa",
        items: [
            { foodName: "Phở bò tái", quantity: 1, optionNames: ["Phần vừa", "Trứng lòng đào"] },
            { foodName: "Quẩy bì", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERED", paymentMethod: "CASH", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 30000, tipAmount: 20000,
        note: "Ít hành nhé, cảm ơn", cancelledReason: "", daysAgo: 6, hoursAgo: 3
    },
    {
        customerKey: "khachThanhHa", restaurantKey: "rest03", driverKey: "taiXeMaiAnh",
        items: [
            { foodName: "Cà phê trứng", quantity: 1, optionNames: ["Sữa đen đá"] },
            { foodName: "Bánh mì chà bông", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERED", paymentMethod: "WALLET", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 25000, tipAmount: 0,
        note: "", cancelledReason: "", daysAgo: 5, hoursAgo: 5
    },
    {
        customerKey: "khachMinhKhoa", restaurantKey: "rest02", driverKey: "taiXeQuangVinh",
        items: [
            { foodName: "Bún chả tái", quantity: 1, optionNames: ["Phần vừa", "Nấm hương"] }
        ],
        status: "DELIVERED", paymentMethod: "CASH", paymentStatus: "PAID", voucherCode: "BUNCHA25", voucherBorneBy: "RESTAURANT",
        discountAmount: 25000, shipFee: 20000, tipAmount: 15000,
        note: "Gọi khi đến", cancelledReason: "", daysAgo: 4, hoursAgo: 2
    },
    {
        customerKey: "khachMinhKhoa", restaurantKey: "rest04", driverKey: "taiXeHuuLong",
        items: [
            { foodName: "Bún thịt nướng đặc biệt", quantity: 1, optionNames: ["Phần lớn", "Bò viên"] },
            { foodName: "Xà lách trộn mè tôm", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERED", paymentMethod: "WALLET", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 35000, tipAmount: 30000,
        note: "Thêm ớt riêng", cancelledReason: "", daysAgo: 3, hoursAgo: 4
    },
    {
        customerKey: "khachThuTrang", restaurantKey: "rest01", driverKey: "taiXeThanhLong",
        items: [
            { foodName: "Phở gà", quantity: 1, optionNames: ["Phần vừa"] },
            { foodName: "Gỏi gà", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERED", paymentMethod: "CASH", paymentStatus: "PAID", voucherCode: "PHOHA15", voucherBorneBy: "RESTAURANT",
        discountAmount: 21600, shipFee: 20000, tipAmount: 0,
        note: "", cancelledReason: "", daysAgo: 3, hoursAgo: 6
    },
    {
        customerKey: "khachGiaBao", restaurantKey: "rest03", driverKey: "taiXeMinhKhoa",
        items: [
            { foodName: "Bạc xỉu", quantity: 1, optionNames: ["Sữa đen đá"] },
            { foodName: "Croissant bơ", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERED", paymentMethod: "WALLET", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 20000, tipAmount: 10000,
        note: "Dành cho mình", cancelledReason: "", daysAgo: 2, hoursAgo: 7
    },
    {
        customerKey: "khachGiaBao", restaurantKey: "rest02", driverKey: "taiXeQuangVinh",
        items: [
            { foodName: "Bún chả nướng", quantity: 1, optionNames: ["Phần vừa"] },
            { foodName: "Nem chua rán", quantity: 1, optionNames: [] },
            { foodName: "Chè đậu xanh", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERED", paymentMethod: "CASH", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 35000, tipAmount: 20000,
        note: "", cancelledReason: "", daysAgo: 2, hoursAgo: 2
    },
    {
        customerKey: "khachThuyLinh", restaurantKey: "rest04", driverKey: "taiXeHuuLong",
        items: [
            { foodName: "Bún thịt nướng chín", quantity: 1, optionNames: ["Phần vừa"] },
            { foodName: "Bánh hỏi cuốn thịt", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERED", paymentMethod: "WALLET", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 25000, tipAmount: 0,
        note: "Không ăn hành", cancelledReason: "", daysAgo: 1, hoursAgo: 3
    },
    {
        customerKey: "khachThuyLinh", restaurantKey: "rest03", driverKey: "taiXeMaiAnh",
        items: [
            { foodName: "Cà phê sữa đá", quantity: 1, optionNames: ["Sữa trà đá"] },
            { foodName: "Tiramisu", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERING", paymentMethod: "WALLET", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 20000, tipAmount: 5000,
        note: "", cancelledReason: "", daysAgo: 0, hoursAgo: 1
    },
    {
        customerKey: "khachThanhHa", restaurantKey: "rest04", driverKey: "taiXeThanhLong",
        items: [
            { foodName: "Bún bò xào", quantity: 1, optionNames: ["Phần vừa"] },
            { foodName: "Trà đá chanh", quantity: 1, optionNames: [] }
        ],
        status: "DELIVERING", paymentMethod: "CASH", paymentStatus: "PENDING", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 25000, tipAmount: 15000,
        note: "", cancelledReason: "", daysAgo: 0, hoursAgo: 2
    },
    {
        customerKey: "khachMinhKhoa", restaurantKey: "rest01", driverKey: "taiXeMinhKhoa",
        items: [
            { foodName: "Phở bò chín", quantity: 1, optionNames: ["Phần vừa"] },
            { foodName: "Xôi xào", quantity: 1, optionNames: [] }
        ],
        status: "CONFIRMED", paymentMethod: "WALLET", paymentStatus: "PAID", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 20000, tipAmount: 0,
        note: "", cancelledReason: "", daysAgo: 0, hoursAgo: 1
    },
    {
        customerKey: "khachThuTrang", restaurantKey: "rest03", driverKey: null,
        items: [
            { foodName: "Bạc xỉu", quantity: 1, optionNames: ["Sữa đen đá"] }
        ],
        status: "CONFIRMED", paymentMethod: "CASH", paymentStatus: "PENDING", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 20000, tipAmount: 0,
        note: "Mang lên tầng 5", cancelledReason: "", daysAgo: 0, hoursAgo: 3
    },
    {
        customerKey: "khachGiaBao", restaurantKey: "rest02", driverKey: null,
        items: [
            { foodName: "Bún chả cuốn", quantity: 1, optionNames: [] }
        ],
        status: "PENDING", paymentMethod: "WALLET", paymentStatus: "PENDING", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 20000, tipAmount: 0,
        note: "", cancelledReason: "", daysAgo: 0, hoursAgo: 1
    },
    {
        customerKey: "khachThuyLinh", restaurantKey: "rest01", driverKey: null,
        items: [
            { foodName: "Phở bò viên", quantity: 1, optionNames: ["Phần vừa"] }
        ],
        status: "PENDING", paymentMethod: "CASH", paymentStatus: "PENDING", voucherCode: "FOODIE20", voucherBorneBy: "SYSTEM",
        discountAmount: 17500, shipFee: 25000, tipAmount: 0,
        note: "Nước riêng", cancelledReason: "", daysAgo: 0, hoursAgo: 2
    },
    {
        customerKey: "khachThanhHa", restaurantKey: "rest02", driverKey: null,
        items: [
            { foodName: "Bún chả tái", quantity: 1, optionNames: [] }
        ],
        status: "CANCELLED", paymentMethod: "WALLET", paymentStatus: "REFUNDED", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 20000, tipAmount: 0,
        note: "", cancelledReason: "Khách đổi ý, không còn nhu cầu", daysAgo: 7, hoursAgo: 5
    },
    {
        customerKey: "khachThuTrang", restaurantKey: "rest04", driverKey: null,
        items: [
            { foodName: "Bún thịt nướng chín", quantity: 1, optionNames: [] }
        ],
        status: "CANCELLED", paymentMethod: "CASH", paymentStatus: "FAILED", voucherCode: null, voucherBorneBy: null,
        discountAmount: 0, shipFee: 25000, tipAmount: 0,
        note: "", cancelledReason: "Quán hết món, quán xin hủy", daysAgo: 8, hoursAgo: 6
    }
]
// Seed runner
// ─────────────────────────────────────────────
const dropDatabase = async () => {
    const dbName = mongoose.connection.name
    console.log(`>>> Dropping database "${dbName}"...`)
    await mongoose.connection.dropDatabase()
    console.log(">>> Database dropped.")
}

const seedRoles = async () => {
    const roles = await Role.insertMany(roleNames.map(name => ({ name })))
    console.log(`>>> Roles: ${roles.length}`)
    return new Map(roles.map(role => [role.name, role._id]))
}

const seedCategories = async () => {
    const categories = await Category.insertMany(categorySeed.map(item => ({ ...item, status: "ACTIVE" })))
    console.log(`>>> Categories: ${categories.length}`)
    return new Map(categories.map(category => [category.slug, category._id]))
}

const seedUsers = async (roleIds: Map<string, mongoose.Types.ObjectId>) => {
    const hashedPassword = await hashPassword(SEED_PASSWORD)

    const users = await User.insertMany(allUsers.map(seedUser => ({
        fullname: seedUser.fullname,
        email: seedUser.email,
        phone: seedUser.phone,
        birthday: new Date(seedUser.birthday),
        address: seedUser.address,
        avatar: null,
        status: seedUser.status ?? "ACTIVE",
        password: hashedPassword,
        roleId: roleIds.get(seedUser.role)
    })))

    console.log(`>>> Users: ${users.length} (password: ${SEED_PASSWORD})`)
    return new Map(users.map((user, index) => [allUsers[index].key, user]))
}

const seedOwners = async (userIds: Map<string, any>) => {
    const owners = await Owner.insertMany(ownerProfiles.map(profile => ({
        userId: userIds.get(profile.userKey)._id,
        citizenId: profile.citizenId,
        citizenImages: { front: "", back: "" },
        taxCode: profile.taxCode,
        bankAccount: {
            bankName: profile.bankName,
            accountNumber: profile.accountNumber,
            accountHolder: profile.accountHolder
        },
        approvalStatus: "APPROVED"
    })))

    console.log(`>>> Owners: ${owners.length}`)
    return new Map(owners.map((owner, index) => [ownerProfiles[index].userKey, owner]))
}

const seedRestaurants = async (userIds: Map<string, any>, ownerIds: Map<string, any>, categoryIds: Map<string, any>) => {
    const restaurantDocs = await Restaurant.insertMany(restaurants.map(restaurant => ({
        name: restaurant.name,
        description: restaurant.description,
        logoImage: restaurant.logoImage,
        coverImage: restaurant.coverImage,
        phone: restaurant.phone,
        address: restaurant.address,
        longitude: restaurant.longitude,
        latitude: restaurant.latitude,
        openTime: restaurant.openTime,
        closeTime: restaurant.closeTime,
        status: restaurant.status,
        approvalStatus: "APPROVED",
        commissionRate: restaurant.commissionRate,
        ownerId: ownerIds.get(restaurant.ownerKey)._id,
        userId: userIds.get(restaurant.userKey)._id
    })))

    await RestaurantCategory.insertMany(restaurants.flatMap((restaurant, index) =>
        restaurant.categorySlugs.map(slug => ({
            restaurantId: restaurantDocs[index]._id,
            categoryId: categoryIds.get(slug)
        }))
    ))

    console.log(`>>> Restaurants: ${restaurantDocs.length}`)
    return new Map(restaurantDocs.map((restaurant, index) => [restaurants[index].key, restaurant]))
}

const seedDrivers = async (userIds: Map<string, any>) => {
    const drivers = await Driver.insertMany(driverProfiles.map(profile => ({
        userId: userIds.get(profile.userKey)._id,
        citizenId: profile.citizenId,
        citizenImages: { front: "", back: "" },
        driverLicenseId: profile.driverLicenseId,
        vehicleModel: profile.vehicleModel,
        vehicleRegistrationId: profile.vehicleRegistrationId,
        licensePlate: profile.licensePlate,
        bankAccount: {
            bankName: profile.bankName,
            accountNumber: profile.accountNumber,
            accountHolder: profile.accountHolder
        },
        presenceStatus: "OFFLINE",
        lastActiveAt: null,
        workStatus: "IDLE",
        currentOrderId: null,
        totalDeliveries: 0
    })))

    console.log(`>>> Drivers: ${drivers.length}`)
    return new Map(drivers.map((driver, index) => [driverProfiles[index].userKey, driver]))
}

const seedMenusFoodsModifiers = async (restaurantIds: Map<string, any>) => {
    let foodCount = 0
    let menuCount = 0
    let groupCount = 0
    let optionCount = 0

    for (const [restaurantKey, seedMenus] of Object.entries(menus)) {
        const restaurant = restaurantIds.get(restaurantKey)
        const restaurantId = restaurant._id
        const commissionRate = restaurant.commissionRate

        // Mỗi quán có bộ nhóm tùy chọn riêng để quản lý độc lập
        const modifierGroupDocs = await ModifierGroup.insertMany(modifierGroups.map(group => ({
            restaurantId,
            name: group.name,
            minSelect: group.minSelect,
            maxSelect: group.maxSelect,
            status: "ACTIVE"
        })))
        groupCount += modifierGroupDocs.length

        const optionDocs = await ModifierOption.insertMany(modifierGroups.flatMap((group, groupIndex) =>
            group.options.map((option, optionIndex) => ({
                modifierGroupId: modifierGroupDocs[groupIndex]._id,
                name: option.name,
                priceAdjustment: option.priceAdjustment,
                platformPrice: calculatePlatformPrice(roundAmount(option.priceAdjustment), commissionRate),
                status: "ACTIVE",
                sortOrder: optionIndex
            }))
        ))
        optionCount += optionDocs.length

        const groupIdByKey = new Map(modifierGroups.map((group, index) => [group.key, modifierGroupDocs[index]._id]))

        for (const seedMenu of seedMenus) {
            const [menu] = await Menu.create([{
                name: seedMenu.name,
                description: seedMenu.description,
                restaurantId,
                status: "ACTIVE"
            }])
            menuCount += 1

            for (const seedFood of seedMenu.foods) {
                const originalPrice = roundAmount(seedFood.originalPrice)

                const [food] = await Food.create([{
                    restaurantId,
                    menuId: menu._id,
                    name: seedFood.name,
                    description: seedFood.description,
                    originalPrice,
                    platformPrice: calculatePlatformPrice(originalPrice, commissionRate),
                    image: seedFood.image,
                    status: "ACTIVE"
                }])
                foodCount += 1

                const groupIds = seedFood.modifierGroupKeys.map(key => groupIdByKey.get(key))

                await FoodModifierGroup.insertMany(groupIds.map(modifierGroupId => ({
                    foodId: food._id,
                    modifierGroupId
                })))
            }
        }
    }

    console.log(`>>> Menus: ${menuCount}, Foods: ${foodCount}, ModifierGroups: ${groupCount}, ModifierOptions: ${optionCount}`)
}

const seedAddresses = async (userIds: Map<string, any>) => {
    const addresses = await Address.insertMany(customerAddresses.map(address => ({
        customerId: userIds.get(address.userKey)._id,
        label: address.label,
        recipientName: address.recipientName,
        recipientPhone: address.recipientPhone,
        addressLine: address.addressLine,
        longitude: address.longitude,
        latitude: address.latitude,
        isDefault: address.isDefault
    })))

    console.log(`>>> Addresses: ${addresses.length}`)
}

const seedWallets = async (userIds: Map<string, any>) => {
    const customers = customerUsers.map(customer => userIds.get(customer.key)._id)
    const wallets = await Wallet.insertMany(customers.map(userId => ({ userId, balance: 0 })))
    console.log(`>>> Wallets: ${wallets.length}`)
    return new Map(wallets.map(wallet => [wallet.userId.toString(), wallet]))
}

const seedShipFees = async () => {
    const fees = await ShipFee.insertMany(shipFees)
    console.log(`>>> ShipFees: ${fees.length}`)
}

const seedVouchers = async (userIds: Map<string, any>, restaurantIds: Map<string, any>) => {
    const adminId = userIds.get("admin01")._id
    const restaurantOwnerKeyByVoucher: Record<string, string> = {
        PHOHA15: "rest01",
        BUNCHA25: "rest02",
        COFFE2X: "rest03"
    }

    const vouchers = await Voucher.insertMany(voucherSeed.map(voucher => ({
        ...voucher,
        restaurantId: restaurantOwnerKeyByVoucher[voucher.code]
            ? restaurantIds.get(restaurantOwnerKeyByVoucher[voucher.code])._id
            : null,
        createdBy: adminId
    })))

    console.log(`>>> Vouchers: ${vouchers.length}`)
    return new Map(vouchers.map(voucher => [voucher.code, voucher]))
}

// Sinh mã đơn dạng FD + yyMMdd + 6 ký tự ngẫu nhiên, giống hàm generateOrderCode của BE
const generateOrderCode = (date: Date) => {
    const datePart = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`
    const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase().slice(0, 6)
    return `FD${datePart}${randomPart}`
}

const seedOrders = async (
    userIds: Map<string, any>,
    ownerIds: Map<string, any>,
    restaurantIds: Map<string, any>,
    driverIds: Map<string, any>,
    walletIds: Map<string, any>,
    voucherIds: Map<string, any>
) => {
    // Lấy giá món và option đã seed sẵn trong DB
    const foods = await Food.find({}, "name platformPrice originalPrice image restaurantId").lean()
    const foodByName = new Map(foods.map(food => [food.name, food]))

    const foodGroupLinks = await FoodModifierGroup.find({}, "foodId modifierGroupId").lean()
    const groupNameById = new Map(
        (await ModifierGroup.find({}, "name").lean()).map(group => [group._id.toString(), group.name])
    )
    const allOptions = await ModifierOption.find({}, "modifierGroupId name priceAdjustment platformPrice").lean()

    // map: foodId -> tên option -> option + tên nhóm
    const optionsByFoodId = new Map<string, Map<string, any>>()

    for (const link of foodGroupLinks) {
        const foodId = link.foodId.toString()
        const groupId = link.modifierGroupId.toString()

        if (!optionsByFoodId.has(foodId)) {
            optionsByFoodId.set(foodId, new Map())
        }

        const foodOptions = optionsByFoodId.get(foodId)!

        for (const option of allOptions) {
            if (option.modifierGroupId.toString() !== groupId) {
                continue
            }

            foodOptions.set(option.name, {
                _id: option._id,
                groupName: groupNameById.get(groupId) ?? "",
                name: option.name,
                priceAdjustment: option.priceAdjustment,
                platformPrice: option.platformPrice
            })
        }
    }

    const createdAt = new Date()
    let orderCount = 0
    let itemCount = 0
    let optionCount = 0
    let settlementCount = 0
    let earningCount = 0

    for (const seed of orderSeed) {
        const customer = userIds.get(seed.customerKey)
        const restaurant = restaurantIds.get(seed.restaurantKey)
        const driver = seed.driverKey ? driverIds.get(seed.driverKey) : null
        const address = customerAddresses.find(
            item => item.userKey === seed.customerKey && item.isDefault
        )
        const voucher = seed.voucherCode ? voucherIds.get(seed.voucherCode) : null

        const orderedAt = new Date(
            createdAt.getTime() - (seed.daysAgo * 24 + seed.hoursAgo) * 60 * 60 * 1000
        )

        const itemPayloads = []
        let foodAmount = 0

        for (const seedItem of seed.items) {
            const food = foodByName.get(seedItem.foodName)

            if (!food) {
                throw new Error(`Food "${seedItem.foodName}" not found for order seed!`)
            }

            const foodOptions = optionsByFoodId.get(food._id.toString()) ?? new Map<string, any>()
            const chosenOptions = []
            let optionUnitPrice = 0

            for (const optionName of seedItem.optionNames) {
                const option = foodOptions.get(optionName)

                if (!option) {
                    throw new Error(`Option "${optionName}" not found for food "${food.name}"!`)
                }

                chosenOptions.push(option)
                optionUnitPrice += option.platformPrice
            }

            const unitPrice = food.platformPrice + optionUnitPrice
            const totalPrice = unitPrice * seedItem.quantity

            foodAmount += totalPrice

            itemPayloads.push({
                food,
                unitPrice,
                foodUnitPrice: food.platformPrice,
                optionUnitPrice,
                quantity: seedItem.quantity,
                totalPrice,
                options: chosenOptions
            })
        }

        const discountAmount = seed.discountAmount
        const totalAmount = foodAmount - discountAmount + seed.shipFee

        const [order] = await Order.create([{
            orderCode: generateOrderCode(orderedAt),
            customerId: customer._id,
            restaurantId: restaurant._id,
            ownerId: restaurant.ownerId,
            driverId: driver?._id ?? null,
            addressLine: address?.addressLine ?? "",
            recipientName: address?.recipientName ?? "",
            recipientPhone: address?.recipientPhone ?? "",
            latitude: address?.latitude,
            longitude: address?.longitude,
            foodAmount,
            discountAmount,
            shipFee: seed.shipFee,
            tipAmount: seed.tipAmount,
            totalAmount,
            commissionRate: restaurant.commissionRate,
            voucherId: voucher?._id ?? null,
            voucherCode: voucher?.code ?? null,
            paymentMethod: seed.paymentMethod,
            paymentStatus: seed.paymentStatus,
            status: seed.status,
            note: seed.note,
            cancelledReason: seed.cancelledReason,
            deliveredAt: seed.status === "DELIVERED" ? new Date(orderedAt.getTime() + 45 * 60 * 1000) : null,
            createdAt: orderedAt,
            updatedAt: orderedAt
        }])
        orderCount += 1

        for (const payload of itemPayloads) {
            const [orderItem] = await OrderItem.create([{
                orderId: order._id,
                foodId: payload.food._id,
                foodName: payload.food.name,
                foodImage: payload.food.image ?? "",
                unitPrice: payload.unitPrice,
                foodUnitPrice: payload.foodUnitPrice,
                optionUnitPrice: payload.optionUnitPrice,
                quantity: payload.quantity,
                totalPrice: payload.totalPrice,
                createdAt: orderedAt,
                updatedAt: orderedAt
            }])
            itemCount += 1

            if (payload.options.length > 0) {
                await OrderItemOption.insertMany(payload.options.map(option => ({
                    orderItemId: orderItem._id,
                    modifierOptionId: option._id,
                    groupName: option.groupName,
                    optionName: option.name,
                    priceAdjustment: option.priceAdjustment,
                    platformPrice: option.platformPrice,
                    createdAt: orderedAt,
                    updatedAt: orderedAt
                })))
                optionCount += payload.options.length
            }
        }

        // VoucherUsage
        if (voucher) {
            await VoucherUsage.create([{
                voucherId: voucher._id,
                userId: customer._id,
                orderId: order._id,
                discountAmount,
                status: seed.status === "CANCELLED" ? "CANCELLED" : "USED",
                usedAt: seed.status === "CANCELLED" ? null : orderedAt,
                createdAt: orderedAt,
                updatedAt: orderedAt
            }])

            await Voucher.updateOne(
                { _id: voucher._id },
                { $inc: { usedQuantity: seed.status === "CANCELLED" ? 0 : 1 } }
            )
        }

        // Ví: nạp tiền và thanh toán
        const wallet = walletIds.get(customer._id.toString())

        if (wallet) {
            const currentWallet = await Wallet.findById(wallet._id).lean()

            if (seed.paymentMethod === "WALLET" && seed.paymentStatus === "PAID") {
                const topupAmount = 500000
                const balanceBefore = currentWallet?.balance ?? 0
                const balanceAfterTopup = balanceBefore + topupAmount

                await Wallet.updateOne({ _id: wallet._id }, { $set: { balance: balanceAfterTopup } })

                await WalletTransaction.create([{
                    walletId: wallet._id,
                    type: "TOPUP",
                    amount: topupAmount,
                    balanceBefore,
                    balanceAfter: balanceAfterTopup,
                    status: "SUCCESS",
                    transactionRef: crypto.randomUUID().replace(/-/g, ""),
                    vnpTransactionNo: `1400${String(Math.floor(Math.random() * 9000000) + 1000000)}`,
                    description: "Nap tien qua VNPay",
                    createdAt: new Date(orderedAt.getTime() - 30 * 60 * 1000),
                    updatedAt: new Date(orderedAt.getTime() - 30 * 60 * 1000)
                }])

                const balanceBeforePay = balanceAfterTopup
                const balanceAfterPay = balanceBeforePay - totalAmount

                await Wallet.updateOne({ _id: wallet._id }, { $set: { balance: balanceAfterPay } })

                await WalletTransaction.create([{
                    walletId: wallet._id,
                    type: "PAYMENT",
                    amount: totalAmount,
                    balanceBefore: balanceBeforePay,
                    balanceAfter: balanceAfterPay,
                    status: "SUCCESS",
                    transactionRef: crypto.randomUUID().replace(/-/g, ""),
                    description: `Thanh toan don hang ${order.orderCode}`,
                    createdAt: orderedAt,
                    updatedAt: orderedAt
                }])
            }
            else if (seed.paymentMethod === "CASH" && seed.paymentStatus === "PAID") {
                const topupAmount = 200000
                const balanceBefore = currentWallet?.balance ?? 0
                const balanceAfter = balanceBefore + topupAmount

                await Wallet.updateOne({ _id: wallet._id }, { $set: { balance: balanceAfter } })

                await WalletTransaction.create([{
                    walletId: wallet._id,
                    type: "TOPUP",
                    amount: topupAmount,
                    balanceBefore,
                    balanceAfter,
                    status: "SUCCESS",
                    transactionRef: crypto.randomUUID().replace(/-/g, ""),
                    vnpTransactionNo: `1400${String(Math.floor(Math.random() * 9000000) + 1000000)}`,
                    description: "Nap tien qua VNPay",
                    createdAt: new Date(orderedAt.getTime() - 60 * 60 * 1000),
                    updatedAt: new Date(orderedAt.getTime() - 60 * 60 * 1000)
                }])
            }
        }

        // Đơn giao thành công mới ghi kết quả phân chia
        if (seed.status === "DELIVERED" && driver) {
            const restaurantDiscountAmount = seed.voucherBorneBy === "RESTAURANT" ? discountAmount : 0
            const systemDiscountAmount = discountAmount - restaurantDiscountAmount
            const netSalesAmount = foodAmount - restaurantDiscountAmount
            const commissionAmount = Math.round(netSalesAmount * restaurant.commissionRate / 100 / 100) * 100
            const restaurantAmount = netSalesAmount - commissionAmount
            const driverTotalEarning = seed.shipFee + seed.tipAmount

            await RestaurantSettlement.create([{
                orderId: order._id,
                restaurantId: restaurant._id,
                ownerId: restaurant.ownerId,
                restaurantDiscountAmount,
                netSalesAmount,
                commissionRate: restaurant.commissionRate,
                commissionAmount,
                restaurantAmount,
                systemDiscountAmount,
                createdAt: orderedAt,
                updatedAt: orderedAt
            }])
            settlementCount += 1

            await DriverEarning.create([{
                orderId: order._id,
                driverId: driver._id,
                deliveryFee: seed.shipFee,
                baseEarning: seed.shipFee,
                tipAmount: seed.tipAmount,
                totalEarning: driverTotalEarning,
                createdAt: orderedAt,
                updatedAt: orderedAt
            }])
            earningCount += 1

            await Driver.updateOne(
                { _id: driver._id },
                { $inc: { totalDeliveries: 1 } }
            )
        }
    }

    console.log(`>>> Orders: ${orderCount}, OrderItems: ${itemCount}, OrderItemOptions: ${optionCount}`)
    console.log(`>>> Settlements: ${settlementCount}, DriverEarnings: ${earningCount}`)
}
const printSummary = async (restaurantIds: Map<string, any>) => {
    console.log("\n=========================================")
    console.log(" SEED COMPLETED")
    console.log("=========================================")
    console.log(` DB: ${mongoose.connection.name}`)
    console.log(` Host: ${mongoose.connection.host}`)
    console.log(`\n Tất cả tài khoản dùng mật khẩu: ${SEED_PASSWORD}\n`)

    console.log(" ADMIN:")
    for (const admin of adminUsers) {
        console.log(`   ${admin.email}  | ${admin.fullname}`)
    }

    console.log("\n OWNER:")
    for (const owner of ownerUsers) {
        console.log(`   ${owner.email}  | ${owner.fullname}`)
    }

    console.log("\n RESTAURANT:")
    for (const restaurant of restaurantUsers) {
        console.log(`   ${restaurant.email}  | ${restaurant.fullname}`)
    }

    console.log("\n CUSTOMER:")
    for (const customer of customerUsers) {
        console.log(`   ${customer.email}  | ${customer.fullname}`)
    }

    console.log("\n DRIVER:")
    for (const driver of driverUsers) {
        console.log(`   ${driver.email}  | ${driver.fullname}`)
    }

    console.log("\n RESTAURANT IDs (dùng cho /owner/restaurants/:restaurantId):")
    for (const [key, restaurant] of restaurantIds.entries()) {
        console.log(`   ${key}  ${restaurant.name}  ->  ${restaurant._id}`)
    }

    console.log("\n=========================================\n")
}

const runSeed = async () => {
    const seedUrl = process.env.MONGO_URL_SEED || DEFAULT_SEED_URL

    console.log(`>>> Connecting to ${seedUrl}`)
    await mongoose.connect(seedUrl)
    console.log(`>>> Connected to "${mongoose.connection.name}" on ${mongoose.connection.host}`)

    await dropDatabase()

    const roleIds = await seedRoles()
    const categoryIds = await seedCategories()
    const userIds = await seedUsers(roleIds)
    const ownerIds = await seedOwners(userIds)
    const restaurantIds = await seedRestaurants(userIds, ownerIds, categoryIds)
    const driverIds = await seedDrivers(userIds)

    await seedMenusFoodsModifiers(restaurantIds)
    await seedAddresses(userIds)
    const walletIds = await seedWallets(userIds)
    await seedShipFees()
    const voucherIds = await seedVouchers(userIds, restaurantIds)
    await seedOrders(userIds, ownerIds, restaurantIds, driverIds, walletIds, voucherIds)

    await printSummary(restaurantIds)
}

runSeed()
    .then(async () => {
        await mongoose.disconnect()
        process.exit(0)
    })
    .catch(async (error) => {
        console.error("Seed failed:", error)
        await mongoose.disconnect()
        process.exit(1)
    })
