import {
  CircleUser,
  Heart,
  House,
  ReceiptText,
  TicketPercent,
} from "lucide-react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/ui/icon";
import { Text as UIText } from "@/components/ui/text";

const TABS = [
  { name: "home", label: "Trang chủ", icon: House },
  { name: "orders", label: "Đơn hàng", icon: ReceiptText },
  { name: "vouchers", label: "Voucher", icon: TicketPercent },
  { name: "favorites", label: "Yêu thích", icon: Heart },
  { name: "profile", label: "Tài khoản", icon: CircleUser },
] as const;

const DISPLAY_ORDER = [
  "orders",
  "vouchers",
  "home",
  "favorites",
  "profile",
] as const;

const ACTIVE_COLOR = "#FF6B15";
const INACTIVE_COLOR = "#96989C";

export default function CustomerTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const onPress = (routeKey: string, isFocused: boolean) => {
    const event = emitter.emit({
      type: "tabPress",
      target: routeKey,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigateToTab(routeKey);
    }
  };

  return (
    <View
      className="bg-transparent px-4"
      style={{ paddingTop: 30, paddingBottom: insets.bottom + 12 }}
    >
      <View className="relative">
        <View
          className="rounded-full bg-white px-3 py-2"
          style={{
            shadowColor: "#0D1116",
            shadowOpacity: 0.1,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
            elevation: 8,
          }}
        >
          <View className="flex-row items-center justify-around">
            {DISPLAY_ORDER.map((name) => {
              const route = state.routes.find((item) => item.name === name);
              const tab = TABS.find((item) => item.name === name);

              if (!route || !tab) {
                return null;
              }

              const routeIndex = state.routes.findIndex(
                (item) => item.name === name,
              );
              const isFocused = state.index === routeIndex;

              // Tab giữa: nav cong bám theo nút tròn, nút nhô ra 1/3.
              if (name === "home") {
                return (
                  <Pressable
                    key={route.key}
                    accessibilityRole="button"
                    accessibilityState={isFocused ? { selected: true } : {}}
                    accessibilityLabel={
                      descriptors[route.key].options.title ?? tab.label
                    }
                    className="w-16 items-center gap-1"
                    onPress={() => onPress(route.key, isFocused)}
                  >
                    <View className="h-12 w-12 items-center justify-center">
                      {/* Phần nav cong vòng lên bám theo nút tròn */}
                      <View
                        className="absolute rounded-full bg-white"
                        style={{
                          top: -33,
                          left: "50%",
                          marginLeft: -36,
                          width: 72,
                          height: 72,
                          shadowColor: "#0D1116",
                          shadowOpacity: 0.1,
                          shadowRadius: 16,
                          shadowOffset: { width: 0, height: 6 },
                          elevation: 8,
                        }}
                      />
                      {/* Nút tròn cam nhô ra 1/3 */}
                      <View
                        className="absolute items-center justify-center rounded-full bg-brand-primary"
                        style={{
                          top: -29,
                          left: "50%",
                          marginLeft: -32,
                          width: 64,
                          height: 64,
                          shadowColor: "#FF6B15",
                          shadowOpacity: 0.35,
                          shadowRadius: 12,
                          shadowOffset: { width: 0, height: 6 },
                          elevation: 10,
                        }}
                      >
                        <Icon as={tab.icon} size={26} color="#FFFFFF" />
                      </View>
                    </View>

                    <UIText
                      className={`text-[11px] ${
                        isFocused
                          ? "font-bold text-brand-primary"
                          : "font-medium text-text-muted"
                      }`}
                    >
                      {tab.label}
                    </UIText>
                  </Pressable>
                );
              }

              const color = isFocused ? ACTIVE_COLOR : INACTIVE_COLOR;

              return (
                <Pressable
                  key={route.key}
                  accessibilityRole="button"
                  accessibilityState={isFocused ? { selected: true } : {}}
                  accessibilityLabel={
                    descriptors[route.key].options.title ?? tab.label
                  }
                  className="w-16 items-center gap-1"
                  onPress={() => onPress(route.key, isFocused)}
                >
                  <View
                    className={`h-12 w-12 items-center justify-center rounded-2xl ${
                      isFocused ? "bg-brand-primary-soft" : "bg-transparent"
                    }`}
                  >
                    <Icon as={tab.icon} size={24} color={color} />
                  </View>

                  <UIText
                    className={`text-[11px] ${
                      isFocused
                        ? "font-bold text-brand-primary"
                        : "font-medium text-text-muted"
                    }`}
                  >
                    {tab.label}
                  </UIText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
