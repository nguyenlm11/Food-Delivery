import mongoose from "mongoose"
import { RestaurantSettlement } from "../models/restaurant.model"
import { DriverEarning } from "../models/driver.model"
import { Voucher } from "../models/voucher.model"
import { AppError } from "../errors/AppError"
import { roundAmount } from "../utils/helper"

//Tính phân chia ăn chia cho một đơn đã giao thành công.
//Voucher quyết định ai chịu khoản giảm giá, dùng để tính ăn chia.
const calculateSettlementSplit = async (order: any, session?: mongoose.ClientSession) => {
    const voucher = order.voucherId
        ? await Voucher.findById(order.voucherId).session(session ?? null).lean()
        : null

    const isSystemVoucher = voucher?.typeVoucher === "SYSTEM"

    // D_food_quan: voucher món ăn do quán chịu -> giảm Base (giảm hoa hồng của quán)
    const restaurantDiscountAmount = !isSystemVoucher && voucher?.type === "FOOD" ? order.discountAmount : 0
    // D_food_system + D_ship_system: voucher do hệ thống chịu -> platform bù
    const systemDiscountAmount = order.discountAmount - restaurantDiscountAmount

    const netSalesAmount = Math.max(0, roundAmount(order.foodAmount - restaurantDiscountAmount))
    const commissionAmount = roundAmount(netSalesAmount * (order.commissionRate / 100))
    // commissionAmount + restaurantAmount luôn đúng bằng netSalesAmount
    const restaurantAmount = netSalesAmount - commissionAmount

    // Tài xế nhận 100% phí giao hàng + 100% tip, voucher freeship không bao giờ làm giảm thu nhập tài xế.
    const driverTotalEarning = roundAmount(order.shipFee + order.tipAmount)

    return {
        restaurantDiscountAmount,
        systemDiscountAmount,
        netSalesAmount,
        commissionAmount,
        restaurantAmount,
        driverTotalEarning
    }
}

//Ghi kết quả phân chia vào bảng doanh thu của quán và bảng thu nhập của tài xế.
//Chỉ được gọi khi đơn đã ở trạng thái DELIVERED.
const handleRecordSettlement = async (order: any, driverId: mongoose.Types.ObjectId, session: mongoose.ClientSession) => {
    if (order?.status !== "DELIVERED") {
        throw new AppError("Settlement is only recorded for delivered orders!", 400, "SETTLEMENT_ORDER_NOT_DELIVERED")
    }

    const split = await calculateSettlementSplit(order, session)

    await RestaurantSettlement.create([{
        orderId: order._id,
        restaurantId: order.restaurantId,
        ownerId: order.ownerId,
        restaurantDiscountAmount: split.restaurantDiscountAmount,
        netSalesAmount: split.netSalesAmount,
        commissionRate: order.commissionRate,
        commissionAmount: split.commissionAmount,
        restaurantAmount: split.restaurantAmount,
        systemDiscountAmount: split.systemDiscountAmount
    }], { session })

    await DriverEarning.create([{
        orderId: order._id,
        driverId,
        deliveryFee: order.shipFee,
        baseEarning: order.shipFee,
        tipAmount: order.tipAmount,
        totalEarning: split.driverTotalEarning
    }], { session })

    return split
}

export { calculateSettlementSplit, handleRecordSettlement }
