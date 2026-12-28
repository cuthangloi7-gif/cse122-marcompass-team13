export const P_GUIDES = {
  product: {
    key: "product",
    name: "Sản phẩm",
    en: "Product",
    icon: "📦",
    theme: "primary",
    desc: "Những gì doanh nghiệp cung cấp cho khách hàng: chất lượng, bao bì, danh mục, dịch vụ đi kèm. Đây là câu trả lời cho câu hỏi “khách hàng mua gì để thỏa mãn nhu cầu?”.",
    prompts: [
      "Khách hàng mục tiêu cần giải quyết nhu cầu gì?",
      "Sản phẩm có đặc điểm, bao bì hay danh mục nào nổi bật?",
      "Có dịch vụ hoặc lợi ích đi kèm nào không?"
    ],
    placeholder: "Mô tả sản phẩm/dịch vụ: đặc điểm nổi bật, bao bì, danh mục, giá trị mang lại cho khách hàng…"
  },
  price: {
    key: "price",
    name: "Giá",
    en: "Price",
    icon: "💰",
    theme: "success",
    desc: "Số tiền khách hàng trả và cách doanh nghiệp định giá: chiến lược giá, ưu đãi, combo, chính sách thanh toán. Giá cần cân bằng giữa giá trị cảm nhận và khả năng chi trả của phân khúc.",
    prompts: [
      "Mức giá cụ thể là bao nhiêu?",
      "Đang dùng chiến lược giá nào (thâm nhập, theo phân khúc, hớt váng…)?",
      "Có ưu đãi, combo hay hỗ trợ thanh toán nào?"
    ],
    placeholder: "Mô tả mức giá, chiến lược giá, ưu đãi, combo, chính sách thanh toán…"
  },
  place: {
    key: "place",
    name: "Phân phối",
    en: "Place",
    icon: "🚚",
    theme: "warning",
    desc: "Cách sản phẩm đến tay khách hàng: kênh bán (trực tuyến, cửa hàng, đại lý), vận chuyển và điểm tiếp cận. Kênh phân phối phải thuận tiện với thói quen mua của phân khúc mục tiêu.",
    prompts: [
      "Khách hàng mua ở đâu thuận tiện nhất?",
      "Kênh trực tiếp và trực tuyến được phối hợp ra sao?",
      "Điểm bán nào giúp tăng trải nghiệm khách hàng?"
    ],
    placeholder: "Mô tả kênh bán, điểm bán, cách đưa sản phẩm đến khách hàng…"
  },
  promotion: {
    key: "promotion",
    name: "Truyền thông",
    en: "Promotion",
    icon: "📣",
    theme: "danger",
    desc: "Cách doanh nghiệp thông báo và thuyết phục khách hàng: quảng cáo, quan hệ công chúng, khuyến mãi, bán hàng cá nhân, mạng xã hội. Cần nêu rõ thông điệp và kênh truyền thông phù hợp.",
    prompts: [
      "Thông điệp chính muốn truyền tải là gì?",
      "Chọn kênh truyền thông nào và vì sao phù hợp phân khúc?",
      "Có hoạt động xúc tiến bán hàng nào?"
    ],
    placeholder: "Mô tả thông điệp, kênh truyền thông và các hoạt động xúc tiến bán hàng…"
  }
};

export const P_KEYS = ["product", "price", "place", "promotion"];

export const EXTRA_QUESTION_GUIDES = {
  journey: {
    key: "journey",
    name: "Hành trình khách hàng",
    en: "Customer Journey",
    icon: "🗺️",
    prompts: [
      "Khách hàng đi qua những giai đoạn và điểm chạm nào?",
      "Cảm xúc của khách hàng thay đổi ra sao ở từng giai đoạn?",
      "Hoạt động marketing nào hỗ trợ ở mỗi giai đoạn?"
    ],
    placeholder: "Mô tả hành trình khách hàng: giai đoạn, điểm chạm, cảm xúc và hoạt động marketing tương ứng…"
  },
  segment: {
    key: "segment",
    name: "Phân khúc thị trường",
    en: "Segmentation",
    icon: "🎯",
    prompts: [
      "Phân khúc mục tiêu gồm những khách hàng nào?",
      "Họ có nhu cầu, nỗi đau và hành vi mua gì nổi bật?",
      "Vì sao chiến dịch phù hợp với phân khúc này?"
    ],
    placeholder: "Mô tả phân khúc mục tiêu: nhân khẩu, nhu cầu, hành vi, kênh tiếp cận…"
  },
  brand: {
    key: "brand",
    name: "Thương hiệu",
    en: "Brand",
    icon: "🏷️",
    prompts: [
      "Thương hiệu muốn chiếm vị trí nào trong tâm trí khách hàng?",
      "Thông điệp và hình ảnh thương hiệu được thể hiện ra sao?",
      "Cảm nhận của khách hàng mục tiêu về thương hiệu là gì?"
    ],
    placeholder: "Mô tả định vị, thông điệp và cảm nhận của khách hàng về thương hiệu…"
  }
};

export const STAGES = [
  { name: "Nhận biết", icon: "👀", color: "#6366f1", desc: "Khách hàng lần đầu biết đến thương hiệu" },
  { name: "Cân nhắc", icon: "🤔", color: "#0ea5e9", desc: "So sánh, tìm hiểu thông tin trước khi quyết định" },
  { name: "Mua", icon: "🛒", color: "#f59e0b", desc: "Thực hiện giao dịch mua hàng" },
  { name: "Dùng", icon: "⭐", color: "#10b981", desc: "Trải nghiệm và cảm nhận sau khi mua" },
  { name: "Trung thành", icon: "🤝", color: "#ec4899", desc: "Quay lại, giới thiệu và gắn bó lâu dài" }
];

export const EMOTIONS = {
  "Tò mò": "🤔",
  "Hào hứng": "😄",
  "Phân vân": "😕",
  "Tin tưởng": "😊",
  "Hài lòng": "😍",
  "Chưa hài lòng": "😟",
  "Trung thành": "🤝"
};

export const EMOTION_OPTIONS = Object.keys(EMOTIONS);

export const CAMPAIGN_STATUS = {
  draft: { label: "Bản nháp", theme: "secondary" },
  running: { label: "Đang chạy", theme: "success" },
  completed: { label: "Hoàn thành", theme: "primary" },
  archived: { label: "Lưu trữ", theme: "secondary" }
};

export const SUBMISSION_STATUS = {
  pending: { label: "Đang chờ chấm", theme: "warning" },
  graded: { label: "Đã chấm", theme: "success" },
  rejected: { label: "Bị từ chối", theme: "danger" }
};

export const EXERCISE_STATUS = {
  open: { label: "Đang mở", theme: "success" },
  closed: { label: "Đã đóng", theme: "secondary" }
};

export const MIN_ANSWER_LENGTH = 30;

export const DEMO_PASSWORD = "123456";

export function emotionEmoji(name) {
  return EMOTIONS[name] || "📍";
}
