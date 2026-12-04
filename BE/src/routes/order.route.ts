import { Router } from "express"
import { checkRole, checkValidJWT } from "../middlewares/jwt.middleware"
import { checkActiveAccount } from "../middlewares/account.middleware"
import { createOrderAPI, quoteOrderAPI, getOrderByIdAPI, getAllOrdersAPI, getMyOrdersAPI, getDriverOrdersAPI, confirmOrderAPI, cancelOrderAPI, pickupOrderAPI, deliverOrderAPI } from "../controllers/order.controller"

const router = Router()

router.post("/orders", checkValidJWT, checkRole("CUSTOMER"), checkActiveAccount, createOrderAPI)

router.get("/orders/quote", checkValidJWT, checkRole("CUSTOMER"), checkActiveAccount, quoteOrderAPI)

router.get("/orders", checkValidJWT, checkRole("ADMIN", "OWNER", "RESTAURANT"), getAllOrdersAPI)
router.get("/orders/me", checkValidJWT, checkRole("CUSTOMER"), checkActiveAccount, getMyOrdersAPI)
router.get("/orders/driver", checkValidJWT, checkRole("DRIVER"), checkActiveAccount, getDriverOrdersAPI)
router.get("/orders/:orderId", checkValidJWT, checkRole("CUSTOMER", "OWNER", "RESTAURANT", "DRIVER", "ADMIN"), getOrderByIdAPI)

router.patch("/orders/:orderId/confirm", checkValidJWT, checkRole("RESTAURANT"), checkActiveAccount, confirmOrderAPI)
router.patch("/orders/:orderId/cancel", checkValidJWT, checkRole("CUSTOMER"), checkActiveAccount, cancelOrderAPI)
router.patch("/orders/:orderId/pickup", checkValidJWT, checkRole("DRIVER"), checkActiveAccount, pickupOrderAPI)
router.patch("/orders/:orderId/deliver", checkValidJWT, checkRole("DRIVER"), checkActiveAccount, deliverOrderAPI)

export default router
