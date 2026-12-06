import { Tabs } from "expo-router"

export default function CustomerLayout() {
    return (
        <Tabs>
            <Tabs.Screen name="index" options={{ title: "Trang chủ" }} />
            <Tabs.Screen name="orders" options={{ title: "Đơn hàng" }} />
            <Tabs.Screen name="cart" options={{ title: "Giỏ hàng" }} />
            <Tabs.Screen name="profile" options={{ title: "Tài khoản" }} />
        </Tabs>
    )
}
