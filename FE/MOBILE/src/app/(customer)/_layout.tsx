import { Tabs } from "expo-router/js-tabs";

import CustomerTabBar from "@/components/layout/CustomerTabBar";

// JS bottom tabs (not NativeTabs) so the bar can be styled with NativeWind.
// Each tab owns a nested Stack inside its own folder (home/, orders/,
// vouchers/, favorites/, profile/).
export default function CustomerLayout() {
  return (
    <Tabs
      // Nền trong suốt để phần "nổi" của pill hiện ra, bỏ viền trên/dưới.
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
        },
      }}
      tabBar={(props) => <CustomerTabBar {...props} />}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="vouchers" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
