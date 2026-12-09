
import { useState } from "react"
import { Pressable, ScrollView, Text, TextInput, View } from "react-native"
import { Image } from "expo-image"
import { Beef, Bell, ChevronDown, ChevronRight, Clock3, Coffee, CookingPot, Flame, IceCreamBowl, MapPin, Pizza, Salad, Search, Soup, Star, Utensils, X, type LucideIcon } from "lucide-react-native"
import { useCssElement } from "nativewind"
import Animated from "react-native-reanimated"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { useCustomerTabScroll } from "../../../features/customer/components/customer-tab-visibility"

const categories = [
  { name: "Cơm", icon: CookingPot, color: "#FFF0DF", iconColor: "#E97824" },
  { name: "Bún, phở", icon: Soup, color: "#E9F3E8", iconColor: "#478B58" },
  { name: "Đồ uống", icon: Coffee, color: "#F1EAFE", iconColor: "#8864C7" },
  { name: "Ăn vặt", icon: Pizza, color: "#FFF0E8", iconColor: "#E77A43" },
  { name: "Món thịt", icon: Beef, color: "#FCE9E9", iconColor: "#D75D5D" },
  { name: "Ăn lành", icon: Salad, color: "#E7F4E9", iconColor: "#4B9861" },
  { name: "Tráng miệng", icon: IceCreamBowl, color: "#FCEBF3", iconColor: "#D76E9C" },
  { name: "Món khác", icon: Utensils, color: "#EAF0FA", iconColor: "#5B7EBA" },
]

const featuredRestaurants = [
  {
    name: "Bếp Nhà · Cơm ngon mỗi ngày",
    cuisine: "Cơm Việt · Món nhà làm",
    rating: "4.8",
    distance: "1.2 km",
    time: "20–30 phút",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80",
    offer: "Giảm 25.000đ",
  },
  {
    name: "The Burger Corner",
    cuisine: "Burger · Đồ ăn nhanh",
    rating: "4.7",
    distance: "1.8 km",
    time: "25–35 phút",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
    offer: "Ưu đãi đến 30%",
  },
  {
    name: "Pizza & Friends",
    cuisine: "Pizza · Món Ý",
    rating: "4.9",
    distance: "2.1 km",
    time: "25–40 phút",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    offer: "Giảm 20.000đ",
  },
]

const popularFoods = [
  {
    name: "Burger bò phô mai",
    restaurant: "The Burger Corner",
    price: "59.000đ",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Salad rau củ tươi",
    restaurant: "Bếp Nhà",
    price: "45.000đ",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Pizza phô mai",
    restaurant: "Pizza & Friends",
    price: "89.000đ",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80",
  },
]

const nearbyRestaurants = [
  {
    name: "Bếp Nhà · Cơm ngon mỗi ngày",
    cuisine: "Cơm Việt · Món nhà làm",
    rating: "4.8",
    distance: "1.2 km",
    time: "20–30 phút",
    image: featuredRestaurants[0].image,
    offer: "Giảm 25.000đ",
  },
  {
    name: "The Burger Corner",
    cuisine: "Burger · Đồ ăn nhanh",
    rating: "4.7",
    distance: "1.8 km",
    time: "25–35 phút",
    image: featuredRestaurants[1].image,
    offer: "Ưu đãi đến 30%",
  },
  {
    name: "Pizza & Friends",
    cuisine: "Pizza · Món Ý",
    rating: "4.9",
    distance: "2.1 km",
    time: "25–40 phút",
    image: featuredRestaurants[2].image,
    offer: "Giảm 20.000đ",
  },
]

const cardShadow = {
  shadowColor: "#392719",
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.06,
  shadowRadius: 8,
  elevation: 2,
}

export default function HomeScreen() {
  const [search, setSearch] = useState("")
  const insets = useSafeAreaInsets()
  const scrollHandler = useCustomerTabScroll()

  return (
    <SafeAreaView edges={["top", "left", "right"]} className="flex-1">
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 88 + Math.max(insets.bottom, 8) + 20 }}
      >
        {/* Header */}
        <View className="bg-accent px-5 pb-5 pt-3">
          <View className="flex-row items-center justify-between">
            <View className="min-w-0 flex-1 flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-2xl border border-[#F8E2D0] bg-[#FFF3E9]">
                <HomeIcon icon={MapPin} size={21} color="#F97316" />
              </View>

              <View className="min-w-0 flex-1">
                <View className="flex-row items-center gap-1">
                  <Text className="text-[10px] font-extrabold tracking-[1.4px] text-[#F97316]">
                    GIAO ĐẾN
                  </Text>
                  <View className="h-1 w-1 rounded-full bg-[#F97316]" />
                </View>

                <Pressable className="mt-1 flex-row items-center gap-1">
                  <Text
                    numberOfLines={1}
                    className="text-[16px] font-extrabold text-[#242424]"
                  >
                    123 Nguyễn Huệ
                  </Text>
                  <HomeIcon icon={ChevronDown} size={16} color="#555555" />
                </Pressable>

                <Text
                  numberOfLines={1}
                  className="mt-0.5 text-[11px] font-medium text-[#929292]"
                >
                  Phường Bến Nghé, TP. Hồ Chí Minh
                </Text>
              </View>
            </View>

            {/* Notification */}
            <Pressable
              className="ml-3 h-11 w-11 items-center justify-center rounded-2xl border border-[#EFEAE5] bg-[#FFFCF9]"
              accessibilityRole="button"
              accessibilityLabel="Thông báo"
            >
              <HomeIcon icon={Bell} size={20} color="#333333" />
              <View className="absolute right-[10px] top-[9px] h-2 w-2 rounded-full border-[1.5px] border-white bg-[#F97316]" />
            </Pressable>
          </View>

          {/* Search */}
          <View className="mt-5 h-[54px] flex-row items-center rounded-2xl border border-[#EDE7E1] bg-[#FFFCFA] px-4">
            <HomeIcon icon={Search} size={21} color="#F97316" />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Bạn muốn ăn gì hôm nay?"
              placeholderTextColor="#A5A5A5"
              accessibilityLabel="Tìm món ăn, nhà hàng"
              autoCorrect={false}
              returnKeyType="search"
              className="ml-3 flex-1 text-[14px] font-medium text-[#292929]"
              style={{ minWidth: 0 }}
            />

            {search.length > 0 ? (
              <Pressable
                onPress={() => setSearch("")}
                className="h-9 w-9 items-center justify-center rounded-full bg-[#F5F0EB]"
                accessibilityRole="button"
                accessibilityLabel="Xóa nội dung tìm kiếm"
              >
                <HomeIcon icon={X} size={17} color="#777777" />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Hero banner */}
        <View className="mx-5 mt-1 h-[190px] overflow-hidden rounded-[26px] border border-[#D96A36] bg-[#D94B19]">
          <Image
            source={{ uri: featuredRestaurants[1].image }}
            contentFit="cover"
            style={{ position: "absolute", width: "100%", height: "100%" }}
          />
          <View className="absolute inset-0 bg-[#30150D]/60" />

          <View className="flex-1 justify-center px-5">
            <View className="self-start rounded-full border border-white/30 bg-[#FFB15F] px-3 py-1.5">
              <Text className="text-[10px] font-extrabold tracking-wider text-[#57240D]">
                DEAL NGON MỖI NGÀY
              </Text>
            </View>

            <Text className="mt-3 text-[29px] font-black leading-[34px] text-white">
              Ăn ngon thả ga{"\n"}Giảm đến 30%
            </Text>

            <Text className="mt-1.5 text-[12px] font-medium text-white/90">
              Khám phá những món ngon đang chờ bạn
            </Text>

            <View className="mt-3 self-start rounded-full border border-white/70 bg-white px-4 py-2">
              <Text className="text-[11px] font-extrabold text-[#E85D20]">
                Khám phá ưu đãi
              </Text>
            </View>
          </View>

          <View className="absolute -bottom-9 -right-8 h-32 w-32 rounded-full border-[18px] border-white/10" />
        </View>

        {/* Categories */}
        <View className="pt-7">
          <View className="mb-4 px-5">
            <Text className="text-[19px] font-extrabold text-[#252525]">
              Bạn muốn ăn gì?
            </Text>
            <Text className="mt-1 text-[12px] text-[#929292]">
              Chọn món yêu thích của bạn
            </Text>
          </View>

          <View className="flex-row flex-wrap px-3">
            {categories.map((category) => (
              <View key={category.name} className="mb-4 w-1/4 items-center">
                <View
                  className="h-[58px] w-[58px] items-center justify-center rounded-[21px] border border-[#EAE3DB]"
                  style={{ backgroundColor: category.color }}
                >
                  <HomeIcon icon={category.icon} size={26} color={category.iconColor} />
                </View>
                <Text className="mt-2.5 text-center text-[11px] font-semibold text-[#444444]">
                  {category.name}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Featured restaurants */}
        <View className="pt-3">
          <SectionHeading
            title="Quán ngon nổi bật"
            subtitle="Những địa điểm được gợi ý cho bạn"
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingBottom: 5 }}
          >
            {featuredRestaurants.map((restaurant) => (
              <View
                key={restaurant.name}
                className="w-[270px] overflow-hidden rounded-[22px] border border-[#EAE3DB] bg-white"
                style={cardShadow}
              >
                <View>
                  <FoodImage
                    uri={restaurant.image}
                    label={restaurant.name}
                    height={158}
                    radius={0}
                  />

                  <View className="absolute left-3 top-3 rounded-full border border-[#F0EAE3] bg-white px-3 py-1.5">
                    <Text className="text-[10px] font-extrabold text-[#E96726]">
                      GỢI Ý
                    </Text>
                  </View>

                  <View className="absolute bottom-3 left-3 flex-row items-center rounded-full border border-white bg-white px-2.5 py-1.5">
                    <HomeIcon icon={Star} size={13} color="#F4A623" />
                    <Text className="ml-1 text-[11px] font-extrabold text-[#282828]">
                      {restaurant.rating}
                    </Text>
                  </View>
                </View>

                <View className="p-3.5">
                  <Text numberOfLines={1} className="text-[15px] font-extrabold text-[#252525]">
                    {restaurant.name}
                  </Text>
                  <Text numberOfLines={1} className="mt-1 text-[11px] text-[#888888]">
                    {restaurant.cuisine}
                  </Text>

                  <View className="mt-2.5 flex-row items-center">
                    <HomeIcon icon={Clock3} size={13} color="#888888" />
                    <Text className="ml-1 text-[11px] text-[#777777]">
                      {restaurant.time}
                    </Text>
                    <View className="mx-2 h-1 w-1 rounded-full bg-[#BBBBBB]" />
                    <Text className="text-[11px] text-[#777777]">
                      {restaurant.distance}
                    </Text>
                  </View>

                  <View className="mt-3 border-t border-[#F0EAE3] pt-3">
                    <View className="self-start rounded-md border border-[#F6D8C3] bg-[#FFF5ED] px-2.5 py-1.5">
                      <Text className="text-[10px] font-bold text-[#E96826]">
                        {restaurant.offer}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Popular foods */}
        <View className="pt-8">
          <SectionHeading
            title="Món ngon phải thử"
            subtitle="Lựa chọn hấp dẫn dành cho bạn"
            icon={Flame}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 13, paddingBottom: 5 }}
          >
            {popularFoods.map((food) => (
              <View
                key={food.name}
                className="w-[166px] overflow-hidden rounded-[21px] border border-[#EAE3DB] bg-white"
                style={cardShadow}
              >
                <FoodImage
                  uri={food.image}
                  label={food.name}
                  height={142}
                  radius={0}
                />

                <View className="p-3">
                  <Text numberOfLines={2} className="min-h-[40px] text-[13px] font-bold leading-5 text-[#292929]">
                    {food.name}
                  </Text>
                  <Text numberOfLines={1} className="mt-1 text-[10px] text-[#929292]">
                    {food.restaurant}
                  </Text>

                  <View className="mt-3 flex-row items-center justify-between border-t border-[#F0EAE3] pt-2.5">
                    <Text className="text-[15px] font-extrabold text-[#F16A25]">
                      {food.price}
                    </Text>
                    <View className="h-7 w-7 items-center justify-center rounded-full border border-[#F97316] bg-[#F97316]">
                      <Text className="text-[19px] font-medium leading-6 text-white">
                        +
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Nearby restaurants */}
        <View className="pt-8">
          <SectionHeading
            title="Gần bạn có gì ngon?"
            subtitle="Khám phá thêm những quán ăn quanh đây"
          />

          <View className="mx-5">
            {nearbyRestaurants.map((restaurant) => (
              <View
                key={restaurant.name}
                className="mb-3 flex-row gap-3 rounded-[20px] border border-[#EAE3DB] bg-white p-3"
                style={cardShadow}
              >
                <FoodImage
                  uri={restaurant.image}
                  label={restaurant.name}
                  height={108}
                  width={112}
                  radius={15}
                />

                <View className="min-w-0 flex-1 justify-center">
                  <Text numberOfLines={2} className="text-[13px] font-extrabold leading-[19px] text-[#292929]">
                    {restaurant.name}
                  </Text>

                  <Text numberOfLines={1} className="mt-1 text-[11px] text-[#929292]">
                    {restaurant.cuisine}
                  </Text>

                  <View className="mt-2 flex-row items-center">
                    <HomeIcon icon={Star} size={13} color="#F4A623" />
                    <Text className="ml-1 text-[11px] font-bold text-[#333333]">
                      {restaurant.rating}
                    </Text>
                    <Text numberOfLines={1} className="ml-2 flex-1 text-[10px] text-[#888888]">
                      {restaurant.distance} · {restaurant.time}
                    </Text>
                  </View>

                  <View className="mt-2 self-start rounded-md border border-[#F6D8C3] bg-[#FFF5ED] px-2 py-1">
                    <Text className="text-[10px] font-bold text-[#E96826]">
                      {restaurant.offer}
                    </Text>
                  </View>
                </View>

                <View className="justify-center">
                  <HomeIcon icon={ChevronRight} size={18} color="#BBBBBB" />
                </View>
              </View>
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  )
}

function SectionHeading({
  title,
  subtitle,
  icon,
}: {
  title: string
  subtitle: string
  icon?: LucideIcon
}) {
  return (
    <View className="mb-4 px-5">
      <View className="flex-row items-center gap-2">
        <Text className="text-[19px] font-extrabold text-[#252525]">
          {title}
        </Text>
        {icon ? <HomeIcon icon={icon} size={19} color="#F97316" /> : null}
      </View>
      <Text className="mt-1 text-[12px] text-[#929292]">
        {subtitle}
      </Text>
    </View>
  )
}

function HomeIcon({
  icon,
  size = 20,
  color = "#F97316",
}: {
  icon: LucideIcon
  size?: number
  color?: string
}) {
  return useCssElement(
    icon,
    {
      size,
      color,
      strokeWidth: 1.9,
      accessible: false,
    },
    { className: "style" }
  )
}

function FoodImage({
  uri,
  label,
  height,
  width = "100%",
  radius = 12,
}: {
  uri: string
  label: string
  height: number
  width?: number | `${number}%`
  radius?: number
}) {
  const [failed, setFailed] = useState(false)

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        failed
          ? `${label}. Không tải được ảnh minh họa`
          : `${label}. Ảnh minh họa`
      }
      className="overflow-hidden bg-[#F0EAE3]"
      style={{ height, width, borderRadius: radius }}
    >
      <View className="absolute inset-0 items-center justify-center gap-2">
        <HomeIcon icon={Utensils} size={25} color="#B8AA9C" />
        <Text className="text-[10px] text-[#9B9085]">
          {failed ? "Ảnh chưa khả dụng" : "Ảnh minh họa"}
        </Text>
      </View>

      {!failed ? (
        <Image
          source={{ uri }}
          contentFit="cover"
          cachePolicy="memory-disk"
          accessible={false}
          style={{ width: "100%", height: "100%" }}
          onError={() => setFailed(true)}
        />
      ) : null}
    </View>
  )
}
