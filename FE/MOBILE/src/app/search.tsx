import { useMemo, useState } from "react"
import { Keyboard, Modal, Pressable, ScrollView, TextInput, View } from "react-native"
import { Image } from "expo-image"
import { router, useLocalSearchParams } from "expo-router"
import { ArrowLeft, ChevronDown, ChevronRight, ChevronUp, History, MapPin, Search, SlidersHorizontal, Star, TicketPercent, TrendingUp, Utensils, X } from "lucide-react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { restaurantCategories } from "@/features/restaurant/data/categories"
import { normalizeSearch, searchRestaurants, sortOptions } from "@/features/restaurant/data/search"
import { Text } from "@/shared/ui/text"
import { cn } from "@/shared/utils/cn"
import { formatMoney } from "@/shared/utils/format"

const radiusOptions = [0, 1, 2, 5]
const deliveryFeeOptions = [0, 15000, 20000, 25000]
const ratingOptions = [0, 4, 4.5, 4.8]
const suggestedSearches = ["Phở bò", "Cơm tấm", "Burger", "Pizza", "Trà sữa", "Khoai tây chiên", "Trà đào", "Cơm gà"]
const recommendationGap = 8
const iconColor = "#756A66"
const accentIconColor = "#F97316"
const numberFormat = new Intl.NumberFormat("vi-VN")
const ratingFormat = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const defaultFilters = { categoryId: "", radius: 0, maxDeliveryFee: 0, minRating: 0, sort: sortOptions[0] }
type Filters = Omit<typeof defaultFilters, "sort"> & { sort: (typeof sortOptions)[number] }
type FilterSheet = "sort" | "deliveryFee" | "rating" | "category"
const recommended = searchRestaurants("").filter(({ restaurant }) => restaurant.status === "ACTIVE")
let recentSearches: string[] = []

function saveRecentSearches(items: string[]) {
  recentSearches = items
}

function RadioList({ options }: { options: { label: string; selected: boolean; onSelect: () => void }[] }) {
  return (
    <View accessibilityRole="radiogroup">
      {options.map(option => (
        <Pressable
          key={option.label}
          accessibilityRole="radio"
          accessibilityState={{ checked: option.selected }}
          onPress={option.onSelect}
          className="min-h-12 flex-row items-center justify-between gap-3 active:opacity-70"
        >
          <Text className="flex-1 font-semibold text-heading">{option.label}</Text>
          <View className={cn("h-5 w-5 items-center justify-center rounded-full border-2", option.selected ? "border-primary" : "border-border")}>
            {option.selected && <View className="h-2.5 w-2.5 rounded-full bg-primary" />}
          </View>
        </Pressable>
      ))}
    </View>
  )
}

export default function SearchScreen() {
  const { categoryId: initialCategoryId } = useLocalSearchParams<{ categoryId?: string }>()
  const { bottom } = useSafeAreaInsets()
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<Filters>(() => ({
    ...defaultFilters,
    categoryId: restaurantCategories.find(category => category.id === initialCategoryId)?.id ?? "",
  }))
  const [draft, setDraft] = useState<Filters>(filters)
  const [history, setHistory] = useState(recentSearches)
  const [showAllSuggestions, setShowAllSuggestions] = useState(false)
  const [recommendationWidth, setRecommendationWidth] = useState(0)
  const [sheet, setSheet] = useState<FilterSheet | null>(null)
  const { categoryId, radius, maxDeliveryFee, minRating, sort } = filters
  const category = restaurantCategories.find(item => item.id === categoryId)
  const showResults = Boolean(query.trim() || category || radius || maxDeliveryFee || minRating)
  const results = useMemo(() => showResults ? searchRestaurants(query, filters) : [], [query, filters, showResults])
  const thumbnailSize = Math.max(0, Math.floor((recommendationWidth - recommendationGap * 2) / 3))
  const filterChips = [
    { id: "sort", label: "Lọc theo", active: Boolean(radius || sort !== "Gần nhất") },
    { id: "deliveryFee", label: maxDeliveryFee ? `Phí giao dưới ${formatMoney(maxDeliveryFee)}` : "Phí giao hàng", active: Boolean(maxDeliveryFee) },
    { id: "rating", label: minRating ? `Từ ${ratingFormat.format(minRating)} sao` : "Số sao", active: Boolean(minRating) },
    { id: "category", label: category ? `Ẩm thực: ${category.name}` : "Ẩm thực", active: Boolean(category) },
  ] as const
  const sheetTitles = { sort: "Lọc theo", deliveryFee: "Phí giao hàng", rating: "Số sao", category: "Ẩm thực" }
  const changed = draft.categoryId !== categoryId || draft.radius !== radius || draft.sort !== sort
    || draft.maxDeliveryFee !== maxDeliveryFee || draft.minRating !== minRating
  const showSheetActions = changed || filterChips.some(chip => chip.id === sheet && chip.active)
  const sheetOptions = {
    sort: sortOptions.map(option => ({ label: option, selected: draft.sort === option, onSelect: () => setDraft({ ...draft, sort: option }) })),
    deliveryFee: deliveryFeeOptions.map(option => ({
      label: option ? `Dưới ${formatMoney(option)}` : "Mọi mức phí",
      selected: draft.maxDeliveryFee === option,
      onSelect: () => setDraft({ ...draft, maxDeliveryFee: option }),
    })),
    rating: ratingOptions.map(option => ({
      label: option ? `Từ ${ratingFormat.format(option)} sao` : "Mọi mức đánh giá",
      selected: draft.minRating === option,
      onSelect: () => setDraft({ ...draft, minRating: option }),
    })),
  }

  function selectSearch(value: string) {
    Keyboard.dismiss()
    setQuery(value)
    rememberSearch(value)
  }

  function rememberSearch(value: string) {
    const text = value.trim()
    if (!text) return

    const nextHistory = [text, ...history.filter(item => normalizeSearch(item) !== normalizeSearch(text))].slice(0, 4)
    saveRecentSearches(nextHistory)
    setHistory(nextHistory)
  }

  function resetSearch() {
    setQuery("")
    setFilters(defaultFilters)
  }

  function openFilter(nextSheet: FilterSheet) {
    Keyboard.dismiss()
    setDraft(filters)
    setSheet(nextSheet)
  }

  function closeFilter() {
    setSheet(null)
  }

  function resetDraft() {
    if (sheet === "sort") setDraft({ ...draft, sort: defaultFilters.sort, radius: 0 })
    if (sheet === "deliveryFee") setDraft({ ...draft, maxDeliveryFee: 0 })
    if (sheet === "rating") setDraft({ ...draft, minRating: 0 })
    if (sheet === "category") setDraft({ ...draft, categoryId: "" })
  }

  function openRestaurant(restaurantId: string) {
    Keyboard.dismiss()
    rememberSearch(query)
    router.push({ pathname: "/restaurant/[restaurantId]", params: { restaurantId } })
  }

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-row items-center gap-2 px-4 pb-3 pt-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          onPress={() => router.canGoBack() ? router.back() : router.replace("/(customer)/home")}
          className="h-12 w-12 items-center justify-center rounded-full active:bg-primary/5"
        >
          <ArrowLeft size={23} color="#2D211D" />
        </Pressable>
        <View className="min-h-12 flex-1 flex-row items-center rounded-xl border border-border bg-surface pl-3 pr-1 focus-within:border-primary">
          <Search size={20} color={iconColor} />
          <TextInput
            accessibilityLabel="Tìm món ăn hoặc quán"
            autoCapitalize="none"
            autoCorrect={false}
            className="min-h-12 flex-1 px-3 text-body-lg text-foreground"
            placeholder="Bạn đang thèm ăn gì?"
            placeholderTextColor={iconColor}
            returnKeyType="search"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => rememberSearch(query)}
          />
          {query.length > 0 && (
            <Pressable accessibilityRole="button" accessibilityLabel="Xóa từ khóa" onPress={() => setQuery("")} className="h-12 w-12 items-center justify-center rounded-full active:opacity-60">
              <X size={19} color={iconColor} />
            </Pressable>
          )}
        </View>
      </View>

      {showResults && (
        <ScrollView
          horizontal
          directionalLockEnabled
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, flexShrink: 0 }}
          contentContainerClassName="gap-2 px-4 pb-2"
        >
          {filterChips.map(chip => (
            <Pressable
              key={chip.id}
              accessibilityRole="button"
              accessibilityState={{ selected: chip.active, expanded: sheet === chip.id }}
              onPress={() => openFilter(chip.id)}
              className={cn("min-h-12 flex-row items-center gap-2 rounded-full border px-4 active:opacity-70", chip.active ? "border-primary bg-primary/10" : "border-border bg-surface")}
            >
              {chip.id === "sort" && <SlidersHorizontal size={17} color={iconColor} />}
              <Text className="font-semibold text-heading">{chip.label}</Text>
              <ChevronDown size={16} color={iconColor} />
            </Pressable>
          ))}
        </ScrollView>
      )}

      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerClassName="gap-5 px-4 pb-6 pt-3">
        {showResults ? (
          <>
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" className="text-section font-extrabold text-foreground">
              {results.length} quán ăn
            </Text>
            {results.length ? (
              <View className="shrink-0">
                {results.map(({ restaurant, matchedFood, foods }, index) => {
                  const previews = matchedFood
                    ? [matchedFood, ...foods.filter(food => food._id !== matchedFood._id)].slice(0, 4)
                    : foods.slice(0, 4)

                  return (
                    <View key={restaurant._id} className={cn("shrink-0 gap-3 py-4", index > 0 && "border-t border-border")}>
                      <Pressable accessibilityRole="button" onPress={() => openRestaurant(restaurant._id)} className="flex-row items-start gap-3 active:opacity-70">
                        <View className="overflow-hidden rounded-xl bg-primary/5" style={{ width: 64, height: 64 }}>
                          <Image source={restaurant.logoImage} style={{ width: 64, height: 64 }} contentFit="cover" accessible={false} />
                        </View>
                        <View className="min-w-0 flex-1 gap-1">
                          <Text className="text-body-lg font-extrabold text-heading">{restaurant.name}</Text>
                          <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
                            <View className="flex-row items-center gap-1">
                              <Star size={14} color={accentIconColor} fill={accentIconColor} />
                              <Text className="text-body-sm text-foreground">{numberFormat.format(restaurant.rating)} ({numberFormat.format(restaurant.totalReviews)})</Text>
                            </View>
                            <View className="flex-row items-center gap-1">
                              <MapPin size={14} color={iconColor} />
                              <Text className="text-body-sm text-muted-foreground">{restaurant.distance.replace(".", ",")}</Text>
                            </View>
                            {maxDeliveryFee > 0 && <Text className="text-body-sm text-muted-foreground">Phí giao {formatMoney(restaurant.deliveryFee)}</Text>}
                            {restaurant.status === "CLOSED" && <Text className="text-body-sm font-semibold text-warning">Tạm nghỉ</Text>}
                          </View>
                          {!!restaurant.offer && (
                            <View className="mt-0.5 flex-row items-center gap-1.5">
                              <TicketPercent size={15} color={accentIconColor} accessible={false} />
                              <Text className="min-w-0 flex-1 text-body-sm font-semibold text-foreground">
                                Voucher quán · {restaurant.offer}
                              </Text>
                            </View>
                          )}
                        </View>
                        <ChevronRight size={18} color={iconColor} />
                      </Pressable>
                      {previews.length > 0 && (
                        <ScrollView horizontal directionalLockEnabled keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
                          {previews.map(food => (
                            <Pressable key={food._id} accessibilityRole="button" accessibilityHint="Mở thực đơn của quán" onPress={() => openRestaurant(restaurant._id)} className="gap-1.5 rounded-xl active:opacity-70" style={{ width: 116 }}>
                              <View className="overflow-hidden rounded-xl bg-primary/5" style={{ width: 116, height: 104 }}>
                                <Image source={food.image} style={{ width: 116, height: 104 }} contentFit="cover" accessible={false} />
                              </View>
                              <Text className="text-body-sm font-extrabold text-primary">{formatMoney(food.platformPrice)}</Text>
                              <Text className="text-body font-bold text-foreground">{food.name}</Text>
                            </Pressable>
                          ))}
                        </ScrollView>
                      )}
                    </View>
                  )
                })}
              </View>
            ) : (
              <View className="items-center gap-3 px-5 py-8">
                <View className="rounded-full bg-primary/5 p-4"><Search size={24} color={iconColor} /></View>
                <Text className="text-lead font-bold text-heading">Không tìm thấy quán</Text>
                <Text className="text-center text-muted-foreground">Thử từ khóa khác hoặc bỏ bớt bộ lọc.</Text>
                <Pressable accessibilityRole="button" onPress={resetSearch} className="min-h-12 justify-center rounded-full bg-primary/10 px-5 active:opacity-70">
                  <Text className="font-bold text-heading">Đặt lại tìm kiếm</Text>
                </Pressable>
              </View>
            )}
          </>
        ) : (
          <View className="shrink-0 gap-7">
            {history.length > 0 && (
              <View className="gap-2">
                <View className="flex-row items-center justify-between">
                  <Text accessibilityRole="header" className="text-section font-extrabold text-foreground">Đã tìm kiếm gần đây</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="Xóa lịch sử tìm kiếm" onPress={() => { saveRecentSearches([]); setHistory([]) }} className="min-h-12 justify-center px-3 active:opacity-70">
                    <Text className="font-semibold text-primary">Xóa</Text>
                  </Pressable>
                </View>
                <View className="flex-row flex-wrap gap-2">
                  {history.map(item => (
                    <Pressable key={item} accessibilityRole="button" accessibilityLabel={item} onPress={() => selectSearch(item)} className="min-h-11 max-w-full flex-row items-center gap-2 rounded-full bg-primary/5 px-3 active:opacity-70">
                      <History size={18} color={iconColor} />
                      <Text numberOfLines={1} className="shrink text-body text-heading">{item}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
            <View className="gap-3">
              <Text accessibilityRole="header" className="text-section font-extrabold text-foreground">Gợi ý tìm kiếm</Text>
              <View className="flex-row flex-wrap gap-2">
                {suggestedSearches.slice(0, showAllSuggestions ? suggestedSearches.length : 5).map(item => (
                  <Pressable key={item} accessibilityRole="button" onPress={() => selectSearch(item)} className="min-h-11 flex-row items-center gap-2 rounded-full bg-primary/5 px-3 active:opacity-70">
                    <TrendingUp size={17} color={accentIconColor} />
                    <Text className="text-body text-heading">{item}</Text>
                  </Pressable>
                ))}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showAllSuggestions ? "Thu gọn gợi ý" : "Xem thêm gợi ý"}
                  accessibilityState={{ expanded: showAllSuggestions }}
                  onPress={() => setShowAllSuggestions(!showAllSuggestions)}
                  className="h-11 w-11 items-center justify-center rounded-full bg-primary/5 active:opacity-70"
                >
                  {showAllSuggestions ? <ChevronUp size={17} color={iconColor} /> : <ChevronDown size={17} color={iconColor} />}
                </Pressable>
              </View>
            </View>
            {recommended.length > 0 && (
              <View className="gap-3">
                <Text accessibilityRole="header" className="text-section font-extrabold text-foreground">Được đề xuất</Text>
                <View
                  onLayout={({ nativeEvent }) => setRecommendationWidth(nativeEvent.layout.width)}
                  className="flex-row flex-wrap gap-y-4"
                  style={{ columnGap: recommendationGap }}
                >
                  {thumbnailSize > 0 && recommended.map(({ restaurant }) => (
                    <Pressable
                      key={restaurant._id}
                      accessibilityRole="button"
                      accessibilityLabel={`${restaurant.name}, ${restaurant.distance}, ${numberFormat.format(restaurant.rating)} sao`}
                      onPress={() => router.push({ pathname: "/restaurant/[restaurantId]", params: { restaurantId: restaurant._id } })}
                      className="gap-1.5 active:opacity-75"
                      style={{ width: thumbnailSize }}
                    >
                      <View
                        className="overflow-hidden rounded-2xl bg-primary/5"
                        style={{ width: thumbnailSize, height: thumbnailSize }}
                      >
                        <Image source={restaurant.logoImage} style={{ width: thumbnailSize, height: thumbnailSize }} contentFit="cover" accessible={false} />
                      </View>
                      <Text numberOfLines={2} className="min-h-10 text-body font-bold text-heading">{restaurant.name}</Text>
                      <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
                        <Text className="text-body-sm text-muted-foreground">{restaurant.distance.replace(".", ",")}</Text>
                        <View className="flex-row items-center gap-1">
                          <Star size={13} color={accentIconColor} fill={accentIconColor} />
                          <Text className="text-body-sm text-muted-foreground">{numberFormat.format(restaurant.rating)}</Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <Modal transparent visible={sheet !== null} animationType="none" onRequestClose={closeFilter} statusBarTranslucent>
        <View className="flex-1 justify-end">
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng bảng tùy chọn" onPress={closeFilter} className="absolute inset-0 bg-scrim/40" />
          <View accessibilityViewIsModal onAccessibilityEscape={closeFilter} className="max-h-[80%] rounded-t-[28px] bg-surface px-5 pt-5" style={{ paddingBottom: Math.max(bottom, 16) }}>
            <Text
              accessibilityRole="header"
              className="pb-2 font-extrabold text-heading"
              style={{ fontSize: 28, lineHeight: 34 }}
            >
              {sheet ? sheetTitles[sheet] : ""}
            </Text>
            <ScrollView className="shrink" contentContainerClassName="gap-4 pb-3 pt-3">
              {sheet === "category" && (
                <View className="flex-row flex-wrap gap-2">
                  {[{ id: "", name: "Tất cả", image: undefined }, ...restaurantCategories].map(item => (
                    <Pressable
                      key={item.id || "all"}
                      accessibilityRole="button"
                      accessibilityState={{ selected: item.id === draft.categoryId }}
                      onPress={() => setDraft({ ...draft, categoryId: item.id })}
                      className="w-[31%] items-center gap-2 rounded-xl px-1 py-2 active:opacity-70"
                    >
                      <View className={cn("items-center justify-center overflow-hidden rounded-full border-2 bg-primary/5", item.id === draft.categoryId ? "border-primary" : "border-transparent")} style={{ width: 60, height: 60 }}>
                        {item.image ? (
                          <Image source={item.image} style={{ width: 56, height: 56 }} contentFit="cover" accessible={false} />
                        ) : (
                          <Utensils size={24} color={iconColor} />
                        )}
                      </View>
                      <Text className={cn("text-center text-body-sm text-heading", item.id === draft.categoryId && "font-bold text-primary")}>{item.name}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
              {sheet && sheet !== "category" && <RadioList options={sheetOptions[sheet]} />}
              {sheet === "sort" && (
                <>
                  <Text accessibilityRole="header" className="text-body-lg font-bold text-heading">Khoảng cách</Text>
                  <RadioList options={radiusOptions.map(option => ({
                    label: option ? `Trong ${option} km` : "Tất cả khoảng cách",
                    selected: draft.radius === option,
                    onSelect: () => setDraft({ ...draft, radius: option }),
                  }))} />
                </>
              )}
            </ScrollView>
            {showSheetActions && (
              <View className={cn("mt-2 flex-row gap-3 pt-3", sheet === "category" && "border-t border-border")}>
                <Pressable accessibilityRole="button" onPress={resetDraft} className="min-h-12 flex-1 items-center justify-center rounded-full border border-border active:opacity-75">
                  <Text className="text-body-lg font-bold text-heading">Đặt lại</Text>
                </Pressable>
                <Pressable accessibilityRole="button" disabled={!changed} accessibilityState={{ disabled: !changed }} onPress={() => { setFilters(draft); closeFilter() }} className={cn("min-h-12 flex-1 items-center justify-center rounded-full active:opacity-75", changed ? "bg-primary" : "bg-primary-disabled")}>
                  <Text className="text-body-lg font-extrabold text-primary-foreground">Áp dụng</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}
