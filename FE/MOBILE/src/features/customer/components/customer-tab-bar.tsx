import { type ComponentProps, useEffect, useState } from "react"
import { Pressable, Text, View } from "react-native"
import { router, Tabs, usePathname, type Href } from "expo-router"
import { Heart, History, Home, ShoppingCart, UserRound, type LucideIcon } from "lucide-react-native"
import { useCssElement } from "nativewind"
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated"
import { useCustomerTabVisibility } from "./customer-tab-visibility"

type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0]

const TAB_CONFIG = [
  { name: "home/index", label: "Trang chủ", icon: Home },
  { name: "orders", label: "Lịch sử", icon: History },
  { name: "favorites/index", label: "Yêu thích", icon: Heart },
  { name: "profile/index", label: "Cá nhân", icon: UserRound },
]

export default function CustomerTabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: TabBarProps) {
  const bottomInset = Math.max(insets.bottom, 0)
  const hidden = useCustomerTabVisibility()
  const pathname = usePathname()

  const [barWidth, setBarWidth] = useState(0)
  const tabWidth = barWidth > 0 ? (barWidth - 8 * 2) / TAB_CONFIG.length : 0

  const visibleTabs = TAB_CONFIG.map((tab) => ({
    ...tab,
    route: state.routes.find((route) => route.name === tab.name),
  })).filter((tab) => tab.route)

  const activeRouteName = state.routes[state.index]?.name
  // Giỏ hàng và chi tiết đơn nằm ở root Stack (không phải tab) nên ẩn tab bar khi mở chúng.
  const isDetailScreen = pathname.startsWith("/orders/") || pathname.startsWith("/cart")
  const activeTabIndex = visibleTabs.findIndex((tab) => tab.name === activeRouteName)

  const activeIndex = useSharedValue(Math.max(0, activeTabIndex))

  useEffect(() => {
    if (activeTabIndex >= 0) {
      activeIndex.value = withTiming(activeTabIndex, { duration: 260 })
    }
  }, [activeTabIndex, activeIndex])

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: activeIndex.value * tabWidth }],
  }))

  const barStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withTiming(
          hidden.get() || isDetailScreen ? 112 + bottomInset : 0,
          { duration: 250 },
        ),
      },
    ],
  }))

  const handleTabPress = (routeKey: string, routeIndex: number) => {
    const event = emitter.emit({
      type: "tabPress",
      target: routeKey,
      canPreventDefault: true,
    })

    if (routeIndex !== state.index && !event.defaultPrevented) {
      navigateToTab(routeKey)
    }
  }

  const handleLongPress = (routeKey: string) => {
    emitter.emit({
      type: "tabLongPress",
      target: routeKey,
    })
  }

  return (
    <Animated.View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-5"
      style={barStyle}
    >
      <View
        pointerEvents="box-none"
        className="mx-4 mb-1 flex-row items-center gap-3"
      >
        <View
          onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
          className="flex-1 flex-row items-center rounded-full border border-border bg-muted p-2"
          style={{
            shadowColor: "#392719",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.08,
            shadowRadius: 16,
            elevation: 8,
          }}
          accessibilityRole="tablist"
        >
          {tabWidth > 0 && activeTabIndex >= 0 ? (
            <Animated.View
              pointerEvents="none"
              className="absolute left-2 top-2 h-[58px] rounded-full bg-primary"
              style={[{ width: tabWidth }, indicatorStyle]}
            />
          ) : null}

          {visibleTabs.map((tab) => {
            const route = tab.route
            if (!route) return null
            const routeIndex = state.routes.indexOf(route)
            const active = activeRouteName === tab.name

            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: active }}
                className="h-[58px] flex-1 items-center justify-center gap-1 active:opacity-70"
                onPress={() => handleTabPress(route.key, routeIndex)}
                onLongPress={() => handleLongPress(route.key)}
              >
                <TabIcon icon={tab.icon} active={active} />
              </Pressable>
            )
          })}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Giỏ hàng"
          className="h-16 w-16 items-center justify-center rounded-full bg-primary active:opacity-70"
          style={{
            shadowColor: "#392719",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.12,
            shadowRadius: 16,
            elevation: 10,
          }}
          onPress={() => router.navigate("/cart" as Href)}
        >
          <ShoppingCart size={26} color="#FFFFFF" strokeWidth={2} />
        </Pressable>
      </View>
    </Animated.View>
  )
}

function TabIcon({ icon, active = false }: { icon: LucideIcon; active?: boolean }) {
  return useCssElement(
    icon,
    {
      size: 21,
      strokeWidth: active ? 2.2 : 1.8,
      className: active ? "text-white" : "text-muted-foreground",
    },
    { className: "style" }
  )
}
