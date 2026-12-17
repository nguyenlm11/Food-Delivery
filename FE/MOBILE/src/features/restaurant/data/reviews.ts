// Đánh giá của khách cho quán.
// NOTE(BE): BE CHƯA CÓ API review/rating. Shape dự kiến:
// GET /restaurants/:restaurantId/reviews -> { rating, totalReviews, distribution, reviews[] }.
// Khi nối API chỉ cần thay ruột getReviewsByRestaurantId.

export interface ReviewItem {
  _id: string
  customerName: string
  rating: number
  comment: string
  createdAt: string
}

const MOCK_REVIEWS: Record<string, ReviewItem[]> = {
  "rest-1": [
    {
      _id: "rv-1",
      customerName: "Nguyễn Thị Lan",
      rating: 5,
      comment: "Cơm nóng, sườn mềm, giao đúng giờ. Sẽ đặt lại.",
      createdAt: "2 ngày trước",
    },
    {
      _id: "rv-2",
      customerName: "Trần Minh Quân",
      rating: 4,
      comment: "Món ngon nhưng phần cơm hơi ít so với giá.",
      createdAt: "5 ngày trước",
    },
    {
      _id: "rv-3",
      customerName: "Lê Thu Hà",
      rating: 5,
      comment: "Đóng gói cẩn thận, trà sữa ngon, ít đường đúng yêu cầu.",
      createdAt: "1 tuần trước",
    },
  ],
  "rest-2": [
    {
      _id: "rv-4",
      customerName: "Phạm Anh Tuấn",
      rating: 5,
      comment: "Burger bò mọng nước, phô mai tan chảy. Khoai tây chiên giòn.",
      createdAt: "3 ngày trước",
    },
    {
      _id: "rv-5",
      customerName: "Đỗ Khánh Linh",
      rating: 4,
      comment: "Ngon, nhưng hơi mặn so với khẩu vị của mình.",
      createdAt: "2 tuần trước",
    },
  ],
  "rest-3": [
    {
      _id: "rv-6",
      customerName: "Vũ Hoàng Nam",
      rating: 5,
      comment: "Pizza hải sản tươi, viền giòn. Đế mỏng đúng kiểu mình thích.",
      createdAt: "1 ngày trước",
    },
  ],
  // Quán tạm nghỉ chưa có đánh giá, để kiểm tra empty state.
  "rest-closed": [],
}

export function getReviewsByRestaurantId(restaurantId: string) {
  return MOCK_REVIEWS[restaurantId] ?? []
}
