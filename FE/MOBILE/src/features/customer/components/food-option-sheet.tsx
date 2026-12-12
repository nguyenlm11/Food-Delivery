import { Modal, Pressable, ScrollView, View } from "react-native"
import { Minus, Plus, X } from "lucide-react-native"
import { Text } from "@/shared/ui/text"

// NOTE(BE): shape bám theo ModifierGroup / ModifierOption / FoodModifierGroup.
// GET /modifier-groups/:modifierGroupId/options trả ModifierOption[].
interface ModifierOption {
  _id: string
  groupId: string
  name: string
  priceAdjustment: number
  sortOrder: number
}

export interface ModifierGroup {
  _id: string
  name: string
  minSelect: number
  maxSelect: number
  options: ModifierOption[]
}

// Sheet chỉ cần 4 field này; FoodItem bên màn chi tiết là superset nên truyền thẳng được.
interface SheetFood {
  name: string
  description: string
  platformPrice: number
  originalPrice: number
}

interface FoodOptionSheetProps {
  food: SheetFood | null
  groups: ModifierGroup[]
  selectedOptions: string[]
  quantity: number
  unitPrice: number
  missingRequired: boolean
  bottomInset: number
  onToggleOption: (group: ModifierGroup, optionId: string) => void
  onChangeQuantity: (next: number) => void
  onClose: () => void
  onConfirm: () => void
}

export default function FoodOptionSheet({
  food,
  groups,
  selectedOptions,
  quantity,
  unitPrice,
  missingRequired,
  bottomInset,
  onToggleOption,
  onChangeQuantity,
  onClose,
  onConfirm,
}: FoodOptionSheetProps) {
  return (
    <Modal
      transparent
      visible={food !== null}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {food ? (
        <View className="flex-1 justify-end">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng chọn món"
            onPress={onClose}
            className="absolute inset-0 bg-scrim/40"
          />

          <View className="max-h-[88%] rounded-t-[28px] bg-surface">
            <ScrollView
              showsVerticalScrollIndicator={false}
              className="shrink"
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingTop: 10,
                paddingBottom: Math.max(bottomInset, 16) + 16,
              }}
            >
              <View className="relative h-8 flex-row items-center justify-center">
                <View className="h-1 w-10 rounded-full bg-border" />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Đóng"
                  hitSlop={8}
                  onPress={onClose}
                  className="absolute right-0 h-8 w-8 items-center justify-center rounded-full bg-muted active:opacity-70"
                >
                  <X size={16} color="#756A66" />
                </Pressable>
              </View>

              <Text className="mt-3 text-lead font-bold leading-[24px] text-foreground">
                {food.name}
              </Text>
              <View className="mt-1.5 flex-row items-baseline gap-2.5">
                <Text className="text-display-md font-extrabold text-primary">
                  {unitPrice.toLocaleString("vi-VN")}đ
                </Text>
                {food.originalPrice > food.platformPrice ? (
                  <Text className="text-body-sm text-subtle-foreground line-through">
                    {food.originalPrice.toLocaleString("vi-VN")}đ
                  </Text>
                ) : null}
              </View>

              <Text className="mt-2.5 text-body-sm leading-[20px] text-muted-foreground">
                {food.description}
              </Text>

              {groups.length > 0 ? (
                <>
                  <Text className="mt-6 text-body-lg font-extrabold text-foreground">Tuỳ chọn</Text>

                  {groups.map((group) => (
                    <View key={group._id} className="mt-4">
                      <View className="flex-row items-baseline gap-2">
                        <Text className="text-body font-bold text-foreground">{group.name}</Text>
                        <Text className="text-label font-semibold text-placeholder">
                          {group.minSelect > 0 ? "Bắt buộc" : `Tối đa ${group.maxSelect}`}
                        </Text>
                      </View>

                      <View className="mt-2 flex-row flex-wrap gap-2">
                        {group.options.map((option) => {
                          const isChosen = selectedOptions.includes(option._id)
                          return (
                            <Pressable
                              key={option._id}
                              accessibilityRole="button"
                              accessibilityState={{ selected: isChosen }}
                              onPress={() => onToggleOption(group, option._id)}
                              className={`rounded-full border px-4 py-2 active:opacity-70 ${
                                isChosen ? "border-primary bg-primary" : "border-border bg-muted"
                              }`}
                            >
                              <Text
                                className={`text-body-sm font-bold ${
                                  isChosen ? "text-white" : "text-muted-foreground"
                                }`}
                              >
                                {option.name}
                                {option.priceAdjustment > 0
                                  ? ` +${option.priceAdjustment.toLocaleString("vi-VN")}đ`
                                  : ""}
                              </Text>
                            </Pressable>
                          )
                        })}
                      </View>
                    </View>
                  ))}
                </>
              ) : null}

              <View className="mt-6 flex-row items-center justify-between">
                <Text className="text-body-lg font-extrabold text-foreground">Số lượng</Text>
                <View className="flex-row items-center gap-4 rounded-full bg-muted px-3 py-1.5">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Giảm số lượng"
                    hitSlop={6}
                    disabled={quantity <= 1}
                    onPress={() => onChangeQuantity(Math.max(1, quantity - 1))}
                    className={`active:opacity-70 ${quantity <= 1 ? "opacity-30" : ""}`}
                  >
                    <Minus size={18} color="#2D211D" />
                  </Pressable>
                  <Text className="min-w-5 text-center text-body-lg font-extrabold text-foreground">
                    {quantity}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tăng số lượng"
                    hitSlop={6}
                    onPress={() => onChangeQuantity(quantity + 1)}
                    className="active:opacity-70"
                  >
                    <Plus size={18} color="#2D211D" />
                  </Pressable>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Thêm vào giỏ hàng"
                accessibilityState={{ disabled: missingRequired }}
                disabled={missingRequired}
                onPress={onConfirm}
                className={`mt-5 items-center justify-center rounded-[28px] py-3.5 active:opacity-70 ${
                  missingRequired ? "bg-primary-disabled" : "bg-primary"
                }`}
              >
                <Text className="text-body-lg font-extrabold text-white">
                  {missingRequired ? "Chọn đủ tuỳ chọn bắt buộc" : "Thêm vào giỏ hàng"}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      ) : null}
    </Modal>
  )
}
