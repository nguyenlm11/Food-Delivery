# Seed dữ liệu mẫu

Script drop toàn bộ database và tạo lại bộ dữ liệu mẫu cho môi trường dev.

## Chạy

```bash
cd BE
npm run seed:full
```

Mặc định dùng `MONGO_URL_SEED` trong `BE/.env` (local `mongodb://127.0.0.1:27017/food_delivery_seed`).
Không có biến này thì script fallback về `mongodb://127.0.0.1:27017/food_delivery_seed`.

> Script chạy `dropDatabase()` trên DB trỏ tới. Đừng trỏ `MONGO_URL_SEED` vào DB production.

## Tài khoản

Tất cả mật khẩu: `123456`

| Role | Email |
|---|---|
| ADMIN | `admin01.fooddelivery@gmail.com`, `admin02.fooddelivery@gmail.com` |
| OWNER | `lehongnhung.chuquan@gmail.com`, `phamquocviet.chuquan@gmail.com`, `vuthimaihanh.chuquan@gmail.com` |
| RESTAURANT | `phohanoi.hanoi@gmail.com`, `buncha.hanoi@gmail.com`, `congcaphe.hcm@gmail.com`, `bunthitnuong.hcm@gmail.com` |
| CUSTOMER | `nguyenthanhha1998@gmail.com`, `dangminhkhoa1995@gmail.com`, `buithutrang2000@gmail.com`, `hoanggiabao1997@gmail.com`, `dothuylinh1999@gmail.com` |
| DRIVER | `tranminhkhoa.taixe@gmail.com`, `lequangvinh.taixe@gmail.com`, `ngothimaianh.taixe@gmail.com`, `danghuulong.taixe@gmail.com`, `vothanhlong.taixe@gmail.com` |

Đăng nhập staff (ADMIN/OWNER/RESTAURANT): `POST /api/auth/staff-login`.
Đăng nhập mobile (CUSTOMER/DRIVER): `POST /api/auth/login`.

## Dữ liệu tạo ra

- 5 roles
- 6 danh mục món ăn
- 19 users, 3 owner profiles, 5 driver profiles
- 4 quán ăn (2 chủ quán, mỗi chủ 2 quán)
- 8 thực đơn, 24 món ăn, 16 nhóm tùy chọn, 52 lựa chọn
- 8 địa chỉ khách hàng
- 5 ví (số dư 0)
- 6 quy tắc phí giao hàng (cơ bản, cao điểm, cuối tuần, lễ, thời tiết)
- 5 mã giảm giá (2 hệ thống, 3 của quán)

Script in ra ID của từng quán để dùng cho route `/owner/restaurants/:restaurantId`.
