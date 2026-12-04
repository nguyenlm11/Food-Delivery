import { Route } from "react-router-dom"
import DashboardLayout from "@/components/layout/DashboardLayout"
import RestaurantAccessRoute from "./guards/RestaurantAccessRoute"
import OverviewPage from "@/pages/restaurant-management/overview/OverviewPage"
import DetailsPage from "@/pages/restaurant-management/details/DetailsPage"
import MenuPage from "@/pages/restaurant-management/menus/MenuPage"
import FoodPage from "@/pages/restaurant-management/foods/FoodPage"
import ModifierGroupPage from "@/pages/restaurant-management/modifier-groups/ModifierGroupPage"
import VoucherPage from "@/pages/restaurant-management/vouchers/VoucherPage"
import OrderPage from "@/pages/restaurant-management/orders/OrderPage"

const restaurantRoutes = (
    <Route element={<DashboardLayout />}>
        <Route path="/restaurant" element={null} />

        <Route element={<RestaurantAccessRoute />}>
            <Route path="/restaurant/:restaurantId/overview" element={<OverviewPage />} />
            <Route path="/restaurant/:restaurantId/details" element={<DetailsPage />} />
            <Route path="/restaurant/:restaurantId/orders" element={<OrderPage />} />
            <Route path="/restaurant/:restaurantId/menus" element={<MenuPage />} />
            <Route path="/restaurant/:restaurantId/foods" element={<FoodPage />} />
            <Route path="/restaurant/:restaurantId/modifier-groups" element={<ModifierGroupPage />} />
            <Route path="/restaurant/:restaurantId/vouchers" element={<VoucherPage />} />
        </Route>
    </Route>
)

export default restaurantRoutes
