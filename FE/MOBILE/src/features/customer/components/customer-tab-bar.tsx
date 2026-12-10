import { type ComponentProps, useEffect, useState } from "react"
import { Pressable, Text, View } from "react-native"
import { Tabs, usePathname } from "expo-router"
import { Heart, Home, Receipt, Ticket, UserRound, type LucideIcon } from "lucide-react-native"
import { useCssElement } from "nativewind"
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated"
import { useCustomerTabVisibility } from "./customer-tab-visibility"

type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0]

// Map theo route name; tab Đơn hàng là nested Stack "orders" (gồm index + [orderId]).
const TAB_CONFIG = [
  { name: "orders", label: "Đơn hàng", icon: Receipt },
  { name: "vouchers/index", label: "Ưu đãi", icon: Ticket },
  { name: "home/index", label: "Trang chủ", icon: Home },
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
  const isDetailScreen = pathname.startsWith("/orders/")
  const activeTabIndex = Math.max(
    0,
    visibleTabs.findIndex((tab) => tab.name === activeRouteName),
  )

  const activeIndex = useSharedValue(activeTabIndex)

  useEffect(() => {
    activeIndex.value = withTiming(activeTabIndex, { duration: 260 })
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
      style={[{ position: "absolute", left: 0, right: 0, bottom: 0 }, barStyle]}
    >
      <View
        onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
        className="mx-4 flex-row items-center rounded-full border border-border bg-surface p-2"
        style={{
          marginBottom: bottomInset + 10,
          shadowColor: "#392719",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 8,
        }}
        accessibilityRole="tablist"
      >
        {tabWidth > 0 ? (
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

              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.15}
                className={`text-[10px] ${active ? "font-bold text-white" : "font-medium text-muted-foreground"
                  }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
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
