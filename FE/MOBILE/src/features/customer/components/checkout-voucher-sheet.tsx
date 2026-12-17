import { useMemo, useState } from "react"
import { Modal, Pressable, ScrollView, TextInput, View } from "react-native"
import { Check, Search, TicketPercent, Truck, X } from "lucide-react-native"
import { Text } from "@/shared/ui/text"
import { formatMoney } from "@/shared/utils/format"
import type { CheckoutVoucher } from "@/features/customer/data/checkout"

// NOTE(BE): danh sách voucher thật CHƯA có API cho CUSTOMER.
// GET /vouchers hiện chỉ mở cho ADMIN | OWNER | RESTAURANT, và không có endpoint
// tra voucher theo code. Quote / Create order nhận voucherId (ObjectId), không phải code.
// Ô nhập mã ở đây chỉ lọc cục bộ trên mock, chưa gọi BE.

interface CheckoutVoucherSheetProps {
  visible: boolean
  vouchers: CheckoutVoucher[]
  selectedId: string | null
  bottomInset: number
  onSelect: (voucherId: string | null) => void
  onClose: () => void
}

export default function CheckoutVoucherSheet({
  visible,
  vouchers,
  selectedId,
  bottomInset,
  onSelect,
  onClose,
}: CheckoutVoucherSheetProps) {
  const [keyword, setKeyword] = useState("")

  const filtered = useMemo(() => {
    const text = keyword.trim().toLowerCase()
    if (!text) return vouchers
    return vouchers.filter(
      (voucher) =>
        voucher.code.toLowerCase().includes(text) || voucher.name.toLowerCase().includes(text),
    )
  }, [vouchers, keyword])

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng chọn voucher"
          onPress={onClose}
          className="absolute inset-0 bg-scrim/40"
        />

        <View className="max-h-[85%] rounded-t-[28px] bg-surface">
          <View className="items-center pt-2.5">
            <View className="h-1 w-10 rounded-full bg-border" />
          </View>

          <View className="mt-3 flex-row items-center justify-between px-5">
            <View>
              <Text className="text-lead font-extrabold tracking-[-0.3px] text-heading">
                Chọn voucher
              </Text>
              <Text className="mt-0.5 text-label text-muted-foreground">
                Áp dụng cho đơn này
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

          {/* Ô nhập mã: NOTE(BE) chỉ lọc cục bộ trên mock, chưa có API kiểm tra mã */}
          <View className="mx-5 mt-3 flex-row items-center gap-2 rounded-full border border-border bg-muted px-4">
            <Search size={15} color="#756A66" />
            <TextInput
              value={keyword}
              onChangeText={setKeyword}
              placeholder="Nhập mã voucher"
              placeholderTextColor="#B8B0AD"
              autoCapitalize="characters"
              className="h-11 flex-1 text-body-sm text-foreground"
            />
            {keyword ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Xoá từ khoá"
                hitSlop={8}
                onPress={() => setKeyword("")}
              >
                <X size={14} color="#756A66" />
              </Pressable>
            ) : null}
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
            {selectedId ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => onSelect(null)}
                className="items-center rounded-full border border-border py-2.5 active:opacity-70"
              >
                <Text className="text-body-sm font-bold text-muted-foreground">
                  Bỏ chọn voucher
                </Text>
              </Pressable>
            ) : null}

            {filtered.length === 0 ? (
              <View className="items-center py-12">
                <View className="h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <TicketPercent size={26} color="#B8B0AD" />
                </View>
                <Text className="mt-3 text-body-sm font-bold text-foreground">
                  Không tìm thấy voucher
                </Text>
                <Text className="mt-0.5 text-center text-label text-muted-foreground">
                  Kiểm tra lại mã hoặc chọn từ danh sách bên dưới.
                </Text>
              </View>
            ) : null}

            {filtered.map((voucher) => {
              const isSelected = voucher._id === selectedId
              const VoucherIcon = voucher.type === "SHIP" ? Truck : TicketPercent

              return (
                <Pressable
                  key={voucher._id}
                  accessibilityRole="button"
                  accessibilityLabel={`Chọn voucher ${voucher.code}`}
                  accessibilityState={{ selected: isSelected, disabled: !voucher.eligible }}
                  disabled={!voucher.eligible}
                  onPress={() => onSelect(voucher._id)}
                  className={
                    isSelected
                      ? "rounded-[20px] border-2 border-primary bg-muted p-4"
                      : "rounded-[20px] border border-border bg-muted p-4 active:opacity-80"
                  }
                >
                  <View className={voucher.eligible ? "opacity-100" : "opacity-45"}>
                    <View className="flex-row items-center gap-2.5 pr-6">
                      <View className="h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <VoucherIcon size={16} color="#C2410C" />
                      </View>

                      <View className="min-w-0 flex-1">
                        <Text numberOfLines={1} className="text-body font-extrabold text-heading">
                          {voucher.code}
                        </Text>
                        <Text numberOfLines={1} className="text-label text-muted-foreground">
                          {voucher.name}
                        </Text>
                      </View>
                    </View>

                    <Text className="mt-2 text-label leading-4 text-muted-foreground">
                      {voucher.description}
                    </Text>

                    <View className="mt-2.5 flex-row items-center gap-2">
                      <View className="rounded-full bg-primary/10 px-2 py-0.5">
                        <Text className="text-micro font-extrabold text-primary">
                          {voucher.type === "SHIP" ? "Giao hàng" : "Món ăn"}
                        </Text>
                      </View>
                      <Text className="text-micro text-muted-foreground">
                        HSD {voucher.endDate} {voucher.endTime}
                      </Text>
                    </View>

                    {!voucher.eligible ? (
                      <Text className="mt-1.5 text-micro font-bold text-destructive">
                        Đơn tối thiểu {formatMoney(voucher.minPrice)}
                      </Text>
                    ) : null}
                  </View>

                  {isSelected ? (
                    <View className="absolute right-4 top-4 h-5 w-5 items-center justify-center rounded-full bg-primary">
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : null}
                </Pressable>
              )
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}
