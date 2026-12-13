import { Tabs } from "expo-router"
import CustomerTabBar from "../../features/customer/components/customer-tab-bar"
import { CustomerTabVisibilityProvider } from "../../features/customer/components/customer-tab-visibility"

export const unstable_settings = { anchor: "home/index" }

export default function CustomerLayout() {
  return (
    <CustomerTabVisibilityProvider>
      <Tabs
        backBehavior="initialRoute"
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: "transparent" },
        }}
        tabBar={(props) => <CustomerTabBar {...props} />}
      >
        <Tabs.Screen name="home/index" options={{ title: "Trang chủ" }} />
        <Tabs.Screen name="orders" options={{ title: "Lịch sử" }} />
        <Tabs.Screen name="favorites/index" options={{ title: "Yêu thích" }} />
        <Tabs.Screen name="profile/index" options={{ title: "Cá nhân" }} />
        <Tabs.Screen name="cart/index" options={{ title: "Giỏ hàng" }} />
      </Tabs>
    </CustomerTabVisibilityProvider>
  )
}
