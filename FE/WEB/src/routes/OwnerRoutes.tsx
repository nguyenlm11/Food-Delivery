import { Route } from "react-router-dom"
import DashboardLayout from "@/components/layout/DashboardLayout"
import OwnerRestaurantPage from "@/pages/restaurant-management/restaurants/RestaurantPage"
import CreateRestaurantPage from "@/pages/restaurant-management/restaurants/CreateRestaurantPage"
import VoucherPage from "@/pages/restaurant-management/vouchers/VoucherPage"
import RestaurantAccessRoute from "./guards/RestaurantAccessRoute"
import OverviewPage from "@/pages/restaurant-management/overview/OverviewPage"
import DetailsPage from "@/pages/restaurant-management/details/DetailsPage"
import MenuPage from "@/pages/restaurant-management/menus/MenuPage"
import FoodPage from "@/pages/restaurant-management/foods/FoodPage"
import ModifierGroupPage from "@/pages/restaurant-management/modifier-groups/ModifierGroupPage"
import OrderPage from "@/pages/restaurant-management/orders/OrderPage"

const ownerRoutes = (
    <Route element={<DashboardLayout />}>
        <Route path="/owner" element={<h1 className="text-title font-semibold">Tổng quan Owner</h1>} />
        <Route path="/owner/restaurants" element={<OwnerRestaurantPage />} />
        <Route path="/owner/restaurants/create" element={<CreateRestaurantPage />} />
        <Route element={<RestaurantAccessRoute />}>
            <Route path="/owner/restaurants/:restaurantId/overview" element={<OverviewPage />} />
            <Route path="/owner/restaurants/:restaurantId/details" element={<DetailsPage />} />
            <Route path="/owner/restaurants/:restaurantId/orders" element={<OrderPage />} />
            <Route path="/owner/restaurants/:restaurantId/reviews" element={<h1 className="text-title font-semibold">Quản lý đánh giá</h1>} />
            <Route path="/owner/restaurants/:restaurantId/menus" element={<MenuPage />} />
            <Route path="/owner/restaurants/:restaurantId/foods" element={<FoodPage />} />
            <Route path="/owner/restaurants/:restaurantId/modifier-groups" element={<ModifierGroupPage />} />
            <Route path="/owner/restaurants/:restaurantId/vouchers" element={<VoucherPage />} />
            <Route path="/owner/restaurants/:restaurantId/payments" element={<h1 className="text-title font-semibold">Quản lý thanh toán</h1>} />
            <Route path="/owner/restaurants/:restaurantId/revenues" element={<h1 className="text-title font-semibold">Quản lý doanh thu</h1>} />
            <Route path="/owner/restaurants/:restaurantId/reports" element={<h1 className="text-title font-semibold">Quản lý báo cáo</h1>} />
        </Route>
    </Route>
)

export default ownerRoutes
