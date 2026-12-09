
import { type ComponentProps } from "react"
import { Pressable, Text, View } from "react-native"
import { Tabs } from "expo-router"
import { Heart, Home, Receipt, Ticket, UserRound, type LucideIcon } from "lucide-react-native"
import { useCssElement } from "nativewind"
import Svg, { Path } from "react-native-svg"
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated"
import { useCustomerTabVisibility } from "./customer-tab-visibility"

type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0]

const tabs = [
  { label: "Đơn hàng", icon: Receipt },
  { label: "Ưu đãi", icon: Ticket },
  { label: "Trang chủ", icon: Home },
  { label: "Yêu thích", icon: Heart },
  { label: "Cá nhân", icon: UserRound },
]

export default function CustomerTabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: TabBarProps) {
  const bottomInset = Math.max(insets.bottom, 0)
  const hidden = useCustomerTabVisibility()

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withTiming(
          hidden.get() ? 112 + bottomInset : 0,
          { duration: 250 }
        ),
      },
    ],
  }))

  const handleTabPress = (index: number) => {
    const route = state.routes[index]

    const event = emitter.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    })

    if (index !== state.index && !event.defaultPrevented) {
      navigateToTab(route.key)
    }
  }

  const handleLongPress = (index: number) => {
    emitter.emit({
      type: "tabLongPress",
      target: state.routes[index].key,
    })
  }

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
        },
        animatedStyle,
      ]}
    >
      <View style={{ height: 112 + bottomInset }}>
        <View
          pointerEvents="none"
          className="absolute bottom-0 w-full"
          style={{
            height: 82 + bottomInset,
            shadowColor: "#392719",
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.07,
            shadowRadius: 14,
            elevation: 10,
          }}
        >
          <Svg
            width="100%"
            height={82}
            viewBox="0 0 360 82"
            preserveAspectRatio="none"
          >
            <Path
              d="
                M 0 22
                Q 0 4 18 4
                H 119
                C 143 4 143 48 180 48
                C 217 48 217 4 241 4
                H 342
                Q 360 4 360 22
                V 82
                H 0
                Z
              "
              fill="#FFFDF9"
              stroke="#EAE3DB"
              strokeWidth="1.2"
            />
          </Svg>

          {bottomInset > 0 && (
            <View
              className="absolute bottom-0 w-full bg-[#FFFDF9]"
              style={{ height: bottomInset }}
            />
          )}
        </View>

        <View
          className="flex-1 flex-row items-end pb-3"
          style={{ paddingBottom: bottomInset + 12 }}
          accessibilityRole="tablist"
        >
          {tabs.map((tab, index) => {
            if (index === 2) {
              return <View key="home-space" className="flex-1" />
            }

            const active = state.index === index

            return (
              <Pressable
                key={state.routes[index].key}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: active }}
                className="min-w-12 flex-1 items-center justify-center gap-2 active:opacity-60"
                onPress={() => handleTabPress(index)}
                onLongPress={() => handleLongPress(index)}
              >
                <TabIcon icon={tab.icon} active={active} />

                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  className={`text-[11px] ${active
                    ? "font-bold text-primary"
                    : "font-medium text-muted-foreground"
                    }`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            )
          })}
        </View>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Trang chủ"
          accessibilityState={{ selected: state.index === 2 }}
          className="absolute left-1/2 top-0 h-[82px] w-[82px] -translate-x-1/2 items-center justify-center rounded-full border-[6px] border-background bg-primary active:opacity-80"
          style={{
            shadowColor: "#F97316",
            shadowOffset: { width: 0, height: 7 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 12,
          }}
          onPress={() => handleTabPress(2)}
          onLongPress={() => handleLongPress(2)}
        >
          <TabIcon icon={Home} floating />
        </Pressable>
      </View>
    </Animated.View>
  )
}

function TabIcon({
  icon,
  active = false,
  floating = false,
}: {
  icon: LucideIcon
  active?: boolean
  floating?: boolean
}) {
  return useCssElement(
    icon,
    {
      size: floating ? 30 : 24,
      strokeWidth: active || floating ? 2.2 : 1.8,
      className: active || floating
        ? "text-primary"
        : "text-muted-foreground",
      color: floating ? "#FFFFFF" : undefined,
    },
    { className: "style" }
  )
}
