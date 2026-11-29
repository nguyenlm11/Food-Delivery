# Quy tắc nghiệp vụ: Tính tiền & Ăn chia

## 1. Phạm vi và mô hình tổng thể

Tài liệu này mô tả quy tắc tính tiền và ăn chia của một đơn hàng.

Bên tham gia:
- **Khách hàng (CUSTOMER)**: thanh toán tiền mặt hoặc ví.
- **Quán ăn (OWNER)**: nhận tiền sau khi đơn hoàn thành.
- **Platform (ADMIN)**: nhận hoa hồng.
- **Tài xế (DRIVER)**: nhận phí giao hàng.

Dòng tiền một chiều: khách → platform → quán, và platform → tài xế.

Mỗi đơn hàng được tính theo 5 bước: (1) giá sàn, (2) phí giao hàng, (3) voucher, (4) tổng tiền khách trả, (5) ăn chia.

## 2. Giá gốc và giá sàn

Quy ước:
- `P` = `originalPrice` — giá bán gốc của quán (số tiền quán muốn nhận).
- `r` = `commissionRate` — tỉ lệ hoa hồng của quán (%), mặc định 20.
- `S` = `platformPrice` — giá sàn khách trả.

Công thức **gross-up**:

```
S = P / (1 - r/100)
```

Ý nghĩa: trong `S` đồng khách trả, `r%` là phần hoa hồng của platform, phần còn lại đúng bằng `P` cho quán.

Ví dụ `P = 30.000`, `r = 20`:
```
S = 30.000 / 0,8 = 37.500
Hoa hồng = 37.500 × 20% = 7.500
Quán nhận = 37.500 - 7.500 = 30.000
```

Vì sao dùng gross-up chứ không phải `P × (1 + r/100)`:
- `P × (1+r)` = 36.000 → hoa hồng thực tế chỉ 6.000 = 16,67% của tiền khách trả, lệch với nghĩa của `commissionRate`.
- Gross-up cho phép đối soát chỉ dựa trên **tiền khách trả**: `commissionAmount = netSalesAmount × r/100`, không cần truy vết giá gốc từng món.
- Nhất quán với mô hình GrabFood / ShopeeFood: hoa hồng tính trên tổng đơn khách trả.

Quy tắc liên quan:
- `commissionRate` chụp từ `Restaurant.commissionRate` vào `Order.commissionRate` tại lúc tạo đơn.
- `platformPrice` được tính 1 lần khi tạo/sửa món (`Food.platformPrice`). Nếu `commissionRate` của quán đổi giữa chừng, món cũ giữ giá sàn cũ, món mới dùng rate mới → cần job đồng bộ nếu nghiệp vụ yêu cầu.
- Tiền làm tròn: làm tròn **một lần duy nhất** ở bước cuối (mục 8).

## 3. Công thức ăn chia tổng quát

Ký hiệu cho một đơn:

| Ký hiệu | Ý nghĩa |
|---|---|
| `G` | Tổng giá sàn món ăn (đã bao gồm hoa hồng) |
| `D_food` | Voucher giảm giá phần **món ăn** |
| `D_ship` | Voucher giảm giá phần **phí giao hàng** |
| `F` | Phí giao hàng gốc (gross ship fee) |
| `r` | `commissionRate` của quán (%) |
| `T` | Phí thanh toán (payment fee) — chưa triển khai |

Nguyên tắc cốt lõi:

```
Base            = G - D_food_quan
Commission      = Base × r/100
Quán nhận       = Base - Commission
Platform nhận   = Commission - D_food_system - D_ship_system + T
```

Trong đó:
- `D_food_quan` = voucher **món ăn do quán chịu** (typeVoucher = RESTAURANT).
- `D_food_system` = voucher **món ăn do hệ thống chịu** (typeVoucher = SYSTEM).
- Voucher hệ thống **không** làm giảm `Base` → không ảnh hưởng hoa hồng của quán.
- Voucher quán **có** làm giảm `Base` → platform hoàn lại phần hoa hồng tương ứng cho quán.

Quy tắc "ai chịu":

| Nguồn chi | Ảnh hưởng Base | Ai chịu tiền |
|---|---|---|
| Voucher món ăn của quán | Có (giảm Base) | Quán chịu toàn bộ phần giảm giá, **trừ** phần hoa hồng được hoàn lại |
| Voucher món ăn của hệ thống | Không | Platform chịu (chi phí marketing) |
| Voucher giảm ship của hệ thống | Không ảnh hưởng món | Platform chịu (xem mục 6) |
| Voucher giảm ship của quán | Không ảnh hưởng món | **Không cho phép** (xem mục 6) |

## 4. Bảng các case chuẩn

Số liệu gốc: `P = 30.000`, `r = 20%` → `S = 37.500`. Phí giao hàng `F = 20.000`.

### Case 1 — Không dùng voucher

```
Khách trả      = 37.500 + 20.000 = 57.500
Base           = 37.500
Commission     = 37.500 × 20% = 7.500
Quán nhận      = 30.000
Platform nhận  = 7.500
Tài xế nhận    = 20.000
```

### Case 2 — Voucher quán giảm 10.000 món ăn

```
Khách trả      = 37.500 - 10.000 + 20.000 = 47.500
Base           = 37.500 - 10.000 = 27.500
Commission     = 27.500 × 20% = 5.500
Quán nhận      = 27.500 - 5.500 = 22.000
Platform nhận  = 5.500
Tài xế nhận    = 20.000
```

Kiểm tra dòng tiền: khách −10.000, quán −8.000 (30.000 → 22.000), platform −2.000 (7.500 → 5.500).

Platform **hoàn lại 2.000** (= 20% × 10.000) cho quán. Quán thực tế chỉ mất 8.000 chứ không phải 10.000.

Đây là điểm khác biệt cốt lõi so với mô hình "markup" (giá sàn 36.000, hoa hồng cố định 6.000): khi đó quán mất trọn 10.000 **và** vẫn trả 6.000 hoa hồng → biên lợi nhuận tụt từ 20% xuống 33%, quán sẽ không bao giờ tạo voucher.

### Case 3 — Voucher hệ thống giảm 5.000 món ăn

```
Khách trả      = 37.500 - 5.000 + 20.000 = 52.500
Base           = 37.500 - 0 = 37.500
Commission     = 37.500 × 20% = 7.500
Quán nhận      = 30.000
Platform nhận  = 7.500 - 5.000 = 2.500
Tài xế nhận    = 20.000
```

Quán không bị ảnh hưởng → đây là cơ chế marketing hiệu quả nhất (miễn phí giao hàng, giảm cho khách mới).

### Case 4 — Voucher hệ thống freeship 20.000

```
Khách trả      = 37.500 + 0 = 37.500
Base           = 37.500
Commission     = 7.500
Quán nhận      = 30.000
Platform nhận  = 7.500
Tài xế nhận    = 20.000   (vẫn nhận đủ, không bị trừ)
```

Platform chịu 20.000 cho khoản freeship (mục 6).

### Case 5 — Voucher hệ thống giảm 50% phí giao hàng

```
Khách trả      = 37.500 + 10.000 = 47.500
Tài xế nhận    = 20.000
Platform nhận  = 7.500 - 10.000 = -2.500  (platform chịu thêm 10.000)
```

### Bảng tổng hợp

| Case | Khách trả | Quán nhận | Platform | Tài xế | Ghi chú |
|---|---|---|---|---|---|
| 1. Không voucher | 57.500 | 30.000 | 7.500 | 20.000 | — |
| 2. Voucher quán 10.000 món | 47.500 | 22.000 | 5.500 | 20.000 | Platform hoàn 2.000 cho quán |
| 3. Voucher hệ thống 5.000 món | 52.500 | 30.000 | 2.500 | 20.000 | Platform chịu 5.000 |
| 4. Freeship hệ thống 20.000 | 37.500 | 30.000 | 7.500 | 20.000 | Platform chịu 20.000 |
| 5. Giảm 50% ship hệ thống | 47.500 | 30.000 | -2.500 | 20.000 | Platform chịu 10.000 |

## 5. Quy tắc làm tròn

- Làm tròn **một lần duy nhất** ở bước tính `totalAmount` và các khoản tiền cuối cùng.
- Tiền VND làm tròn về **bội số 100 đồng** (bỏ phần dưới 100).
- Thứ tự: tính từng khoản trên giá trị chưa làm tròn → làm tròn từng khoản tiền → kiểm tra tổng.
- Ưu tiên giữ cân bằng: `Tổng khách trả = Quán + Platform + Tài xế (+ Tip)`. Nếu chênh do làm tròn, điều chỉnh phần của platform (bên có biên nhất).
- `commissionAmount` và `restaurantAmount` phải **cộng lại đúng bằng** `netSalesAmount`.

## 6. Phí giao hàng và tài xế

### Công thức tính phí giao hàng (giữ nguyên hiện tại)

Nguồn: `BE/src/services/shipfee.service.ts` → `handleCalculateShipFee`.

```
distanceKm = round(geolib.getDistance(quán, khách) / 1000, 1)   // làm tròn 1 chữ số thập phân
extraKm    = max(0, distanceKm - 1)
fee        = baseFee + extraKm × perKmFee
```

Sau đó nhân với các hệ số theo thứ tự:

| Rule | Điều kiện | Tác động |
|---|---|---|
| `BASE_FEE` | luôn | `baseFee = 15.000`, `perKmFee = 5.000` (giá trị seed hiện tại) |
| `PEAK_HOUR` | giờ trong `[startTime, endTime]` | `× multiplier` (seed: 1.3, 17:00–21:00) |
| `WEEKEND` | T7 hoặc CN | `× multiplier` (seed: 1.15) |
| `HOLIDAY` | đúng ngày `specialDate` (DD-MM) | `× multiplier` |
| `WEATHER` | rule đang ACTIVE | `× multiplier` |

Giá trị seed: `BASE_FEE 15.000 + 5.000/km`, `PEAK_HOUR 1.3`, `WEEKEND 1.15`.

Lưu ý: khoảng cách dưới 1 km vẫn tính `baseFee`; chỉ phần vượt 1 km mới tính theo km.

### Nguyên tắc ăn chia ship fee (đã chốt)

1. **Tài xế nhận 100% phí giao hàng gốc** (`grossShipFee`). Không có trừ phí sàn vào phí giao hàng.
2. **Tip 100% về tài xế.**
3. Voucher giảm ship **không bao giờ làm giảm thu nhập của tài xế**.
4. **Không cho quán tạo voucher giảm ship** (typeVoucher = RESTAURANT + type = SHIP bị cấm).
5. Voucher giảm ship chỉ được hệ thống tạo (typeVoucher = SYSTEM + type = SHIP).
6. Voucher `type = SHIP` **không được trừ vào tiền món ăn**.

### Khi khách dùng voucher giảm ship

```
grossShipFee   = F                          (giá giao hàng gốc theo công thức mục 6)
shipDiscount   = D_ship                     (số tiền khách được giảm)
customerShipFee = max(0, F - D_ship)         (tiền ship khách thực trả)
Driver nhận    = F                          (100%, không đổi)
Platform bù    = D_ship                     (hệ thống chịu)
```

Không có quỹ marketing nội bộ: khoản bù freeship của hệ thống **được ghi nhận như chi phí của platform** (số âm trong phần platform của settlement), việc cấp ngân sách thực hiện ở **luồng ngoài dự án** này.

### Với voucher `type = FOOD`

Voucher loại FOOD không đụng vào ship fee. Phí giao hàng giữ nguyên, tài xế nhận đủ.

## 7. Ví dụ minh hoạ đầy đủ

### Ví dụ A — Đơn 2 món, không voucher

Món 1: `P = 30.000`, `r = 20%` → `S = 37.500`
Món 2: `P = 50.000`, `r = 20%` → `S = 62.500`
Option món 2: `priceAdjustment = 5.000` (chưa gross-up — xem mục 9)
Khoảng cách 2,5 km → `F = 15.000 + 1,5 × 5.000 = 22.500`

```
G          = 37.500 + 62.500 + 5.000 = 105.000
Khách trả  = 105.000 + 22.500 = 127.500
Base       = 105.000
Commission = 105.000 × 20% = 21.000
Quán nhận  = 84.000
Platform   = 21.000
Tài xế     = 22.500
```

Kiểm tra: 84.000 + 21.000 + 22.500 = 127.500

### Ví dụ B — Đơn 2 món, voucher quán giảm 20.000

```
G          = 105.000
D_food     = 20.000 (quán chịu)
F          = 22.500
Khách trả  = 105.000 - 20.000 + 22.500 = 107.500
Base       = 105.000 - 20.000 = 85.000
Commission = 85.000 × 20% = 17.000
Quán nhận  = 85.000 - 17.000 = 68.000
Platform   = 17.000
Tài xế     = 22.500
```

Kiểm tra: 68.000 + 17.000 + 22.500 = 107.500
Quán mất 30.000 − 20.000 = 10.000 so với giá gốc; platform hoàn lại 4.000 (= 20% × 20.000).

### Ví dụ C — Đơn 2 món, voucher hệ thống freeship

```
G          = 105.000
F          = 22.500
D_ship     = 22.500 (hệ thống chịu)
Khách trả  = 105.000 + 0 = 105.000
Base       = 105.000
Commission = 21.000
Quán nhận  = 84.000
Platform   = 21.000 - 22.500 = -1.500
Tài xế     = 22.500
```

Kiểm tra: 84.000 + (−1.500) + 22.500 = 105.000
Platform âm 1.500 → chi phí freeship của chiến dịch.

## 8. Nội dung bổ sung cần thêm sau

### 8.1 Phí thanh toán (payment fee)

Chưa triển khai. Chuẩn ngành: 2–3% tiền khách trả (VNPay/Momo) + phí cố định. Khi có, `Platform nhận` ở mục 3 sẽ cộng thêm `T`, khách trả thêm `T` → tổng khách trả tăng.

### 8.2 Giới hạn quỹ freeship của voucher hệ thống

**TODO (để làm sau):** có cần giới hạn quỹ cho voucher hệ thống giảm ship không (ví dụ tối đa N freeship/ngày, hoặc tổng ngân sách theo tháng)? Nếu có thì cần:
- Bảng cấu hình quỹ theo voucher hoặc theo campaign.
- Chặn khi hết quỹ (lỗi `VOUCHER_QUOTA_EXCEEDED`).
- Báo cáo số freeship đã dùng.

### 8.3 Chu kỳ đối soát và payout

**Không áp dụng — dự án dùng tiền ảo.** Không có bước chuyển tiền thật cho quán/tài xế: khách trả qua `Wallet` (số dư trong app), `RestaurantSettlement` và `DriverEarning` **chính là sổ cái (ledger)** ghi con số mỗi bên được bao nhiêu. Không cần bảng payout, không cần ví Owner/Driver, không cần job gom theo kỳ.

Nếu sau này làm tiền thật thì mới cần: bảng `OwnerPayout` / `DriverPayout` (gom theo `ownerId` vì 1 Owner sở hữu nhiều nhà hàng), snapshot `bankAccount` tại thời điểm phát sinh, và Admin duyệt trước khi chuyển.

### 8.4 Hoàn/hủy đơn

Chưa có. Cần: đảo ngược hoa hồng, hoàn voucher theo đúng nguồn chi (quán chịu → quay lại quán; hệ thống chịu → quay lại platform), xử lý `VoucherUsage.status` (hiện chỉ có `USED`).

Lưu ý: hiện `handleCancelOrder` chỉ cho hủy ở trạng thái `PENDING` — tức là **trước khi** settlement được ghi. Nên chưa cần đảo ngược `RestaurantSettlement`/`DriverEarning`. Nếu sau này cho phép hủy đến `DELIVERING`, phải xoá dòng settlement tương ứng.

## 9. Khác biệt giữa nghiệp vụ này và code hiện tại

Bảng dưới liệt kê các điểm cần sửa để code khớp với tài liệu này.

| # | Vấn đề | File hiện tại | Cần làm |
|---|---|---|---|
| 1 | Modifier option không gross-up → rò hoa hồng | `BE/src/services/order.service.ts:61` (`unitPrice = food.platformPrice + optionTotal`) | Gross-up `optionTotal` hoặc tính hoa hồng trên tổng giá sàn ở bước settlement |
| 2 | `Order` không lưu ai chịu voucher | `BE/src/models/order.model.ts` (chỉ có `discountAmount`, `voucherId`, `voucherCode`) | Thêm snapshot `voucherType`, `voucherTarget`, `foodDiscount`, `shipDiscount` |
| 3 | `RestaurantSettlement` thiếu khoản trợ giấy của platform | `BE/src/models/restaurant.model.ts:134` (thiếu `systemDiscountAmount`, `platformSubsidyAmount`) | Thêm 2 field |
| 4 | Voucher SHIP bị trừ nhầm vào tiền món | `BE/src/services/order.service.ts:129-142` | Tách `foodDiscount` và `shipDiscount`, tính `totalAmount = foodAmount - foodDiscount + max(0, shipFee - shipDiscount)` |
| 5 | ~~Chưa có runtime settlement~~ | ✅ Đã có `BE/src/services/settlement.service.ts` (`handleRecordSettlement`), gọi trong `handleDeliverOrder` **sau khi** đơn chuyển sang `DELIVERED` | Đã xong |
| 6 | Chưa có endpoint đổi trạng thái đơn | `BE/src/routes/order.route.ts` (chỉ có `POST /orders`, `GET /orders/quote`) | ~~Thêm luồng chuyển trạng thái~~ → Đã có `confirm` / `cancel` / `pickup` / `deliver`. **Còn thiếu:** gán tài xế (dispatch) — `Order.driverId` chưa có đường set nên `pickup`/`deliver` luôn 403 |
| 7 | Seed chia ship fee 70/30 | `BE/scripts/seed-full.ts:796-820` (`baseEarning = round(shipFee × 0.7)`) | Đổi thành 100% về tài xế |
| 8 | Seed settlement luôn tính case 1 | `BE/scripts/seed-full.ts:798-806` (`restaurantDiscountAmount: 0`, `netSalesAmount = foodAmount`) | Tính theo voucher thật của từng đơn |
| 9 | Owner chưa có ví | `BE/src/models/owner.model.ts` (chỉ có `bankAccount`) | ~~Thêm ví owner~~ → Không cần: dự án dùng tiền ảo, `RestaurantSettlement` là sổ cái (mục 8.3) |
| 10 | Chưa cấm voucher RESTAURANT + type SHIP | `BE/src/services/voucher.service.ts:23` | Validate chặn |
| 11 | `minPrice` của voucher SHIP so với `shipFee` | `BE/src/services/order.service.ts:129-133` | `minPrice` nên so với tổng đơn món ăn, không so với phí giao hàng |
| 12 | Tip hardcode 0 | `BE/src/services/order.service.ts:224` | Cho phép khách chọn tip, 100% về tài xế |
| 13 | `DriverEarning` không có trường subsidy | `BE/src/models/driver.model.ts:136-219` | ~~Cần thêm~~ → Không cần: tài xế nhận 100% phí giao hàng, voucher freeship không bao giờ làm giảm thu nhập tài xế (mục 6) |
| 14 | `platformPrice` không làm tròn | `BE/src/services/food.service.ts:11-14` | Làm tròn bội số 100 theo mục 5 |

## 10. Câu hỏi còn mở

- [ ] Có giới hạn quỹ freeship cho voucher hệ thống không? (mục 8.2 — để làm sau)
- [ ] Phí dịch vụ tính thêm % trên đơn có không, hay chỉ gộp vào hoa hồng? (mục 8.1)
- [ ] Có thu thuế VAT/PPN trên phần quán nhận không? (`Owner.taxCode` hiện có nhưng chưa dùng)
