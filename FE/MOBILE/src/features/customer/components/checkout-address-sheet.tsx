import { Modal, Pressable, ScrollView, View } from "react-native"
import { Briefcase, Check, Home, MapPin, Plus, X } from "lucide-react-native"
import { Text } from "@/shared/ui/text"
import type { CheckoutAddress } from "@/features/customer/data/checkout"

// Shape bám Address model của BE: GET /addresses/me
// label chỉ nhận "HOME" | "OFFICE", và bắt buộc longitude + latitude khi tạo.

interface CheckoutAddressSheetProps {
  visible: boolean
  addresses: CheckoutAddress[]
  selectedId: string
  bottomInset: number
  onSelect: (addressId: string) => void
  onClose: () => void
}

const LABEL_TEXT: Record<CheckoutAddress["label"], string> = {
  HOME: "Nhà riêng",
  OFFICE: "Văn phòng",
}

export default function CheckoutAddressSheet({
  visible,
  addresses,
  selectedId,
  bottomInset,
  onSelect,
  onClose,
}: CheckoutAddressSheetProps) {
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng chọn địa chỉ"
          onPress={onClose}
          className="absolute inset-0 bg-scrim/40"
        />

        <View className="max-h-[80%] rounded-t-[28px] bg-surface">
          {/* Handle */}
          <View className="items-center pt-2.5">
            <View className="h-1 w-10 rounded-full bg-border" />
          </View>

          <View className="mt-3 flex-row items-center justify-between px-5">
            <View>
              <Text className="text-lead font-extrabold tracking-[-0.3px] text-heading">
                Giao đến
              </Text>
              <Text className="mt-0.5 text-label text-muted-foreground">
                {addresses.length} địa chỉ đã lưu
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              hitSlop={8}
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-muted active:opacity-70"
            >
              <X size={16} color="#756A66" />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              gap: 10,
              paddingHorizontal: 16,
              paddingTop: 14,
              paddingBottom: Math.max(bottomInset, 16) + 16,
            }}
          >
            {addresses.map((address) => {
              const isSelected = address._id === selectedId
              const LabelIcon = address.label === "OFFICE" ? Briefcase : Home

              return (
                <Pressable
                  key={address._id}
                  accessibilityRole="button"
                  accessibilityLabel={`Chọn địa chỉ ${address.addressLine}`}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelect(address._id)}
                  className={
                    isSelected
                      ? "rounded-[20px] border-2 border-primary bg-muted p-4 active:opacity-80"
                      : "rounded-[20px] border border-border bg-muted p-4 active:opacity-80"
                  }
                >
                  <View className="flex-row items-center gap-2 pr-6">
                    <LabelIcon size={14} color={isSelected ? "#C2410C" : "#756A66"} />
                    <Text className="text-body font-extrabold text-heading">
                      {LABEL_TEXT[address.label]}
                    </Text>
                    {address.isDefault ? (
                      <View className="rounded-full bg-primary/10 px-2 py-0.5">
                        <Text className="text-micro font-extrabold text-primary">Mặc định</Text>
                      </View>
                    ) : null}
                  </View>

                  <Text className="mt-1.5 text-body-sm font-bold text-foreground">
                    {address.recipientName} · {address.recipientPhone}
                  </Text>

                  <View className="mt-1 flex-row items-start gap-1">
                    <MapPin size={12} color="#756A66" />
                    <Text numberOfLines={2} className="flex-1 text-label leading-4 text-muted-foreground">
                      {address.addressLine}
                    </Text>
                  </View>

                  {isSelected ? (
                    <View className="absolute right-4 top-4 h-5 w-5 items-center justify-center rounded-full bg-primary">
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : null}
                </Pressable>
              )
            })}

            {/* NOTE(BE): POST /addresses bắt buộc longitude + latitude, nên màn thêm
                địa chỉ cần map picker. Chưa làm trong giai đoạn UI-first này. */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thêm địa chỉ mới"
              accessibilityState={{ disabled: true }}
              disabled
              className="flex-row items-center justify-center gap-1.5 rounded-[20px] border border-dashed border-border py-3.5"
            >
              <Plus size={14} color="#B8B0AD" />
              <Text className="text-body-sm font-bold text-placeholder">Thêm địa chỉ mới</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}
