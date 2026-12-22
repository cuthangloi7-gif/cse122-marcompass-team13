// Du lieu mau dong bo tu db.json de chay duoc ca khi mo truc tiep file HTML
window.SEED_DATA = {
  "users": [
    { "id": 1, "name": "Nguyễn Minh Anh", "role": "student", "email": "minhanh@tlus.edu.vn", "className": "65MKT1", "status": "active", "createdAt": "2026-09-01" },
    { "id": 2, "name": "Trần Quốc Bảo", "role": "student", "email": "quocbao@tlus.edu.vn", "className": "65MKT1", "status": "active", "createdAt": "2026-09-01" },
    { "id": 3, "name": "Lê Thu Hà", "role": "student", "email": "thuha@tlus.edu.vn", "className": "65MKT1", "status": "active", "createdAt": "2026-09-01" },
    { "id": 4, "name": "Phạm Đức Huy", "role": "student", "email": "duchuy@tlus.edu.vn", "className": "65MKT1", "status": "active", "createdAt": "2026-09-02" },
    { "id": 5, "name": "Võ Ngọc Mai", "role": "student", "email": "ngocmai@tlus.edu.vn", "className": "65MKT1", "status": "active", "createdAt": "2026-09-02" },
    { "id": 6, "name": "ThS. Hoàng Lan Phương", "role": "teacher", "email": "gv.phuong@tlus.edu.vn", "className": "65MKT1", "status": "active", "createdAt": "2026-08-20" },
    { "id": 7, "name": "Quản trị viên Hệ thống", "role": "admin", "email": "admin@tlus.edu.vn", "className": "SYSTEM", "status": "active", "createdAt": "2026-08-15" }
  ],
  "courses": [
    { "id": 1, "code": "MKT101", "name": "Nguyên lý Marketing", "semester": "HK1 2026-2027", "teacherId": 6, "studentCount": 5, "status": "active", "createdAt": "2026-08-25" },
    { "id": 2, "code": "MKT202", "name": "Marketing Kỹ thuật số", "semester": "HK1 2026-2027", "teacherId": 6, "studentCount": 38, "status": "active", "createdAt": "2026-08-25" },
    { "id": 3, "code": "MKT205", "name": "Quản trị Thương hiệu", "semester": "HK2 2026-2027", "teacherId": 6, "studentCount": 0, "status": "draft", "createdAt": "2026-09-10" },
    { "id": 4, "code": "MKT210", "name": "Hành vi Khách hàng", "semester": "HK1 2026-2027", "teacherId": 6, "studentCount": 42, "status": "active", "createdAt": "2026-08-28" },
    { "id": 5, "code": "MKT301", "name": "Chiến lược Marketing tích hợp", "semester": "HK2 2025-2026", "teacherId": 6, "studentCount": 40, "status": "archived", "createdAt": "2026-01-10" }
  ],
  "topics": [
    {
      "id": 1,
      "courseId": 1,
      "chapter": "Chương 1",
      "title": "Tổng quan về Marketing & Giá trị khách hàng",
      "summary": "Hiểu nhu cầu, mong muốn, cầu thị trường và cách doanh nghiệp tạo giá trị bền vững.",
      "example": "Vinamilk định vị sữa tươi sạch 100% đáp ứng nhu cầu dinh dưỡng hằng ngày của gia đình Việt.",
      "durationMinutes": 45,
      "status": "published",
      "updatedAt": "2026-09-05"
    },
    {
      "id": 2,
      "courseId": 1,
      "chapter": "Chương 2",
      "title": "Phân khúc thị trường, Mục tiêu & Định vị (STP)",
      "summary": "Cách chia nhóm khách hàng theo nhân khẩu học, tâm lý, hành vi và chọn phân khúc trọng tâm.",
      "example": "Highlands Coffee nhắm đến sinh viên và dân văn phòng thành thị muốn không gian làm việc thoải mái.",
      "durationMinutes": 60,
      "status": "published",
      "updatedAt": "2026-09-10"
    },
    {
      "id": 3,
      "courseId": 1,
      "chapter": "Chương 3",
      "title": "Chiến lược Sản phẩm & Giá (Product & Price)",
      "summary": "Thiết kế thuộc tính, bao bì, vòng đời sản phẩm và các phương pháp định giá cạnh tranh.",
      "example": "Xiaomi áp dụng định giá thâm nhập thị trường với cấu hình cao, giá dễ tiếp cận cho người trẻ.",
      "durationMinutes": 60,
      "status": "published",
      "updatedAt": "2026-09-15"
    },
    {
      "id": 4,
      "courseId": 1,
      "chapter": "Chương 4",
      "title": "Kênh phân phối & Truyền thông (Place & Promotion)",
      "summary": "Kết hợp kênh bán trực tuyến - ngoại tuyến và phối hợp quảng cáo, PR, khuyến mãi, KOL.",
      "example": "Coolmate bán trực tiếp qua website/sàn TMĐT (D2C) kết hợp video ngắn trên TikTok.",
      "durationMinutes": 55,
      "status": "published",
      "updatedAt": "2026-09-20"
    },
    {
      "id": 5,
      "courseId": 1,
      "chapter": "Chương 5",
      "title": "Hành trình khách hàng (Customer Journey)",
      "summary": "Theo dõi 5 giai đoạn Nhận biết → Cân nhắc → Mua → Sử dụng → Trung thành và tối ưu điểm chạm.",
      "example": "Shopee tối ưu từ quảng cáo flash sale đến trải nghiệm freeship và nhắc mua lại qua app.",
      "durationMinutes": 50,
      "status": "draft",
      "updatedAt": "2026-09-25"
    }
  ],
  "campaigns": [
    {
      "id": 1,
      "name": "Cà phê sạch Mộc An",
      "brand": "Mộc An Coffee",
      "segment": "Sinh viên",
      "budget": 50000000,
      "status": "running",
      "isCaseStudy": true,
      "objective": "Tăng nhận diện thương hiệu trong khuôn viên các trường đại học Hà Nội.",
      "summary": "Combo cà phê pha phin đóng gói gọn nhẹ, giá sinh viên, bán qua quầy pop-up và Shopee.",
      "createdAt": "2026-09-12"
    },
    {
      "id": 2,
      "name": "Tết sum vầy - Về nhà thật vui",
      "brand": "Coca-Cola VN",
      "segment": "Gia đình trẻ",
      "budget": 300000000,
      "status": "completed",
      "isCaseStudy": true,
      "objective": "Củng cố gắn kết cảm xúc gia đình và tăng doanh số mùa Tết.",
      "summary": "Bao bì én vàng phiên bản giới hạn, TVC cảm xúc và chiến dịch bàn ăn gia đình trên mạng xã hội.",
      "createdAt": "2026-09-01"
    },
    {
      "id": 3,
      "name": "Đi học nhẹ vai cùng Ba Lô Xanh",
      "brand": "GreenPack",
      "segment": "Sinh viên",
      "budget": 40000000,
      "status": "running",
      "isCaseStudy": false,
      "objective": "Bán 1.500 sản phẩm ba lô tái chế trong tháng tựu trường.",
      "summary": "Thông điệp sống xanh, bảo hành 2 năm, ưu đãi nhóm 3 bạn giảm 15%.",
      "createdAt": "2026-09-18"
    },
    {
      "id": 4,
      "name": "Bữa sáng dinh dưỡng 5 phút",
      "brand": "OatFresh",
      "segment": "Nhân viên văn phòng",
      "budget": 120000000,
      "status": "draft",
      "isCaseStudy": false,
      "objective": "Thử nghiệm gói yến mạch pha nhanh tại 20 tòa nhà văn phòng.",
      "summary": "Chiến dịch dùng thử miễn phí buổi sáng kết hợp mã giảm giá đặt hàng định kỳ.",
      "createdAt": "2026-09-22"
    },
    {
      "id": 5,
      "name": "Chạy bộ vì môi trường",
      "brand": "Biti's Hunter",
      "segment": "Gen Z yêu thể thao",
      "budget": 200000000,
      "status": "completed",
      "isCaseStudy": true,
      "objective": "Lan tỏa dòng giày chạy nhẹ và xây dựng cộng đồng người dùng trẻ.",
      "summary": "Sự kiện chạy bộ kết hợp thử thách tích bước chân đổi voucher trên ứng dụng.",
      "createdAt": "2026-08-29"
    },
    {
      "id": 6,
      "name": "Khóa học tiếng Anh giao tiếp cấp tốc",
      "brand": "SpeakUp",
      "segment": "Sinh viên",
      "budget": 65000000,
      "status": "archived",
      "isCaseStudy": false,
      "objective": "Thu hút 300 học viên đăng ký học thử trong quý 2.",
      "summary": "Chiến dịch cũ đã kết thúc, lưu trữ để sinh viên tham khảo cách phân tích kênh quảng cáo.",
      "createdAt": "2026-05-15"
    }
  ],
  "mktMixes": [
    { "id": 1, "campaignId": 1, "product": "Cà phê sạch rang mộc đóng túi 250g và gói pha nhanh", "price": "45.000đ - 55.000đ/túi, combo 2 túi giảm 10%", "place": "Quầy pop-up ký túc xá, Shopee, TikTok Shop", "promotion": "Minigame checkin nhận ly miễn phí, review từ sinh viên KOC" },
    { "id": 2, "campaignId": 2, "product": "Lon & thùng Coca-Cola phiên bản Tết én vàng", "price": "Giá niêm yết 195.000đ/thùng, tặng kèm ly thủy tinh", "place": "Siêu thị, tạp hóa toàn quốc, sàn TMĐT", "promotion": "TVC truyền hình, billboard, chiến dịch mạng xã hội #VeNhaAnTet" },
    { "id": 3, "campaignId": 3, "product": "Ba lô chống nước làm từ vải nhựa tái chế, ngăn laptop 15.6 inch", "price": "399.000đ/chiếc, mua nhóm 3 giảm 15%", "place": "Website chính hãng, Shopee Mall, cửa hàng đại lý trường học", "promotion": "Video thử nghiệm chống nước trên TikTok, booth trải nghiệm tân sinh viên" },
    { "id": 4, "campaignId": 4, "product": "Yến mạch trái cây sấy lạnh đóng gói khẩu phần 50g", "price": "22.000đ/gói, gói tháng 20 gói giá 390.000đ", "place": "Cửa hàng tiện lợi, ứng dụng giao hàng, đặt định kỳ website", "promotion": "Phát mẫu thử sáng thứ 2, voucher 25% cho đơn đầu tiên" },
    { "id": 5, "campaignId": 5, "product": "Giày chạy bộ đế nhẹ thoáng khí phiên bản Xanh", "price": "899.000đ - 1.199.000đ/đôi", "place": "Chuỗi cửa hàng Biti's, website, gian hàng chính hãng online", "promotion": "Sự kiện chạy cộng đồng, KOL thể thao, thử thách Strava" },
    { "id": 6, "campaignId": 6, "product": "Khóa học giao tiếp trực tuyến 12 buổi có trợ giảng", "price": "1.200.000đ/khóa, học thử 2 buổi miễn phí", "place": "Zoom, landing page đăng ký, fanpage Facebook", "promotion": "Quảng cáo Facebook, livestream chữa phát âm miễn phí" }
  ],
  "journeys": [
    { "id": 1, "campaignId": 1, "stage": "Nhận biết", "touchpoint": "Video TikTok & poster ở căng-tin", "emotion": "Tò mò", "action": "Dừng lại xem và quét QR tìm hiểu" },
    { "id": 2, "campaignId": 1, "stage": "Cân nhắc", "touchpoint": "Trang sản phẩm Shopee & đánh giá", "emotion": "Cân nhắc", "action": "So sánh giá và đọc bình luận người mua" },
    { "id": 3, "campaignId": 1, "stage": "Mua", "touchpoint": "Quầy pop-up & giỏ hàng online", "emotion": "Hào hứng", "action": "Áp mã sinh viên và đặt mua gói thử" },
    { "id": 4, "campaignId": 1, "stage": "Sử dụng", "touchpoint": "Hướng dẫn pha in trên bao bì", "emotion": "Hài lòng", "action": "Pha uống buổi sáng trước giờ lên lớp" },
    { "id": 5, "campaignId": 1, "stage": "Trung thành", "touchpoint": "Nhóm Facebook khách hàng thân thiết", "emotion": "Tin tưởng", "action": "Mua lại theo tháng và giới thiệu bạn cùng phòng" }
  ],
  "segments": [
    { "id": 1, "name": "Sinh viên", "ageRange": "18 - 22 tuổi", "income": "Thấp - Trung bình", "needs": "Giá hợp lý, tiện lợi, hợp xu hướng mạng xã hội", "channel": "TikTok, Facebook, Shopee" },
    { "id": 2, "name": "Nhân viên văn phòng", "ageRange": "23 - 35 tuổi", "income": "Trung bình - Khá", "needs": "Tiết kiệm thời gian, chất lượng ổn định, giao nhanh", "channel": "LinkedIn, Facebook, App giao hàng" },
    { "id": 3, "name": "Gia đình trẻ", "ageRange": "27 - 40 tuổi", "income": "Khá", "needs": "An toàn sức khỏe, gói tiết kiệm, uy tín thương hiệu", "channel": "TV, Siêu thị, YouTube" },
    { "id": 4, "name": "Gen Z yêu thể thao", "ageRange": "18 - 26 tuổi", "income": "Trung bình", "needs": "Năng động, thiết kế cá tính, cộng đồng truyền cảm hứng", "channel": "Instagram, TikTok, Strava" },
    { "id": 5, "name": "Chủ quán nhỏ", "ageRange": "28 - 45 tuổi", "income": "Khá", "needs": "Giá sỉ ổn định, hỗ trợ giao định kỳ, tư vấn bán hàng", "channel": "Zalo OA, Hội nhóm kinh doanh" }
  ],
  "exercises": [
    {
      "id": 1,
      "title": "Phân tích 4P cho chiến dịch Cà phê sạch Mộc An",
      "topicId": 3,
      "focusP": "Product",
      "dueDate": "2026-10-15",
      "maxScore": 10,
      "status": "open",
      "prompt": "Hãy đánh giá điểm mạnh/yếu của yếu tố Sản phẩm và đề xuất 1 cải tiến bao bì phù hợp sinh viên.",
      "createdAt": "2026-09-20"
    },
    {
      "id": 2,
      "title": "Đề xuất chiến lược Giá cho dòng Ba Lô Xanh",
      "topicId": 3,
      "focusP": "Price",
      "dueDate": "2026-10-20",
      "maxScore": 10,
      "status": "open",
      "prompt": "Phân tích phương án định giá theo nhóm 3 sinh viên và so sánh với đối thủ cùng phân khúc.",
      "createdAt": "2026-09-22"
    },
    {
      "id": 3,
      "title": "Thiết kế kênh phân phối cho Yến mạch OatFresh",
      "topicId": 4,
      "focusP": "Place",
      "dueDate": "2026-10-25",
      "maxScore": 10,
      "status": "open",
      "prompt": "Lựa chọn 2 kênh phân phối hiệu quả nhất cho dân văn phòng và giải thích lý do.",
      "createdAt": "2026-09-24"
    },
    {
      "id": 4,
      "title": "Lập kế hoạch truyền thông ra mắt sản phẩm xanh",
      "topicId": 4,
      "focusP": "Promotion",
      "dueDate": "2026-10-30",
      "maxScore": 10,
      "status": "open",
      "prompt": "Đề xuất thông điệp chính, 2 kênh truyền thông và 1 hoạt động khuyến mãi thu hút Gen Z.",
      "createdAt": "2026-09-26"
    },
    {
      "id": 5,
      "title": "Vẽ hành trình khách hàng cho quán trà sữa",
      "topicId": 5,
      "focusP": "Promotion",
      "dueDate": "2026-11-05",
      "maxScore": 10,
      "status": "closed",
      "prompt": "Mô tả 5 giai đoạn từ Nhận biết đến Trung thành kèm điểm chạm và cảm xúc khách hàng.",
      "createdAt": "2026-09-10"
    }
  ],
  "submissions": [
    {
      "id": 1,
      "exerciseId": 1,
      "studentId": 1,
      "studentName": "Nguyễn Minh Anh",
      "submittedAt": "2026-10-01",
      "content": "Sản phẩm có hương vị rang mộc rõ nét, phù hợp xu hướng sạch. Nên bổ sung túi zip nhỏ 100g giá 22.000đ để sinh viên dễ dùng thử.",
      "status": "graded",
      "score": 9,
      "feedback": "Phân tích sát nhu cầu sinh viên, đề xuất cỡ gói thử rất thực tế."
    },
    {
      "id": 2,
      "exerciseId": 1,
      "studentId": 2,
      "studentName": "Trần Quốc Bảo",
      "submittedAt": "2026-10-02",
      "content": "Cà phê Mộc An dễ pha, bao bì đơn giản. Có thể in thêm mã QR hướng dẫn cách pha lạnh cold brew.",
      "status": "graded",
      "score": 8,
      "feedback": "Ý tưởng tốt, cần nói rõ thêm lợi ích so với cà phê hòa tan."
    },
    {
      "id": 3,
      "exerciseId": 2,
      "studentId": 1,
      "studentName": "Nguyễn Minh Anh",
      "submittedAt": "2026-10-03",
      "content": "Giảm 15% theo nhóm giúp tăng kích thước đơn hàng, tuy nhiên cần giới hạn thời gian để tạo cảm giác gấp rút.",
      "status": "graded",
      "score": 7.5,
      "feedback": "Tư duy giá đúng hướng, nên tính thêm biên lợi nhuận sau giảm."
    },
    {
      "id": 4,
      "exerciseId": 2,
      "studentId": 3,
      "studentName": "Lê Thu Hà",
      "submittedAt": "2026-10-03",
      "content": "Mức giá 399.000đ hơi cao với tân sinh viên, đề xuất chia 2 dòng tiêu chuẩn và nâng cao.",
      "status": "graded",
      "score": 5.5,
      "feedback": "Nhận xét đúng vấn đề giá nhưng thiếu số liệu so sánh đối thủ."
    },
    {
      "id": 5,
      "exerciseId": 3,
      "studentId": 2,
      "studentName": "Trần Quốc Bảo",
      "submittedAt": "2026-10-04",
      "content": "Nên bán tại cửa hàng tiện lợi gần văn phòng và app giao hàng buổi sáng.",
      "status": "graded",
      "score": 6,
      "feedback": "Chọn kênh hợp lý, cần bổ sung chi phí trưng bày và chiết khấu."
    },
    {
      "id": 6,
      "exerciseId": 3,
      "studentId": 4,
      "studentName": "Phạm Đức Huy",
      "submittedAt": "2026-10-05",
      "content": "Kênh website đặt định kỳ theo tháng kết hợp quầy sampling tại sảnh tòa nhà giúp giữ chân khách hàng quen.",
      "status": "graded",
      "score": 5,
      "feedback": "Chưa làm rõ quy trình giao hàng lạnh/bảo quản và lý do chọn kênh."
    },
    {
      "id": 7,
      "exerciseId": 4,
      "studentId": 5,
      "studentName": "Võ Ngọc Mai",
      "submittedAt": "2026-10-06",
      "content": "Thông điệp 'Chọn nhẹ, sống xanh'. Chạy video ngắn TikTok với KOC sinh viên và tặng voucher 15% cho ảnh checkin.",
      "status": "pending",
      "score": null,
      "feedback": ""
    },
    {
      "id": 8,
      "exerciseId": 2,
      "studentId": 5,
      "studentName": "Võ Ngọc Mai",
      "submittedAt": "2026-10-06",
      "content": "Đề xuất áp dụng giá tâm lý 389.000đ kèm quà tặng túi bút vải tái chế thay vì giảm tiền mặt.",
      "status": "pending",
      "score": null,
      "feedback": ""
    },
    {
      "id": 9,
      "exerciseId": 4,
      "studentId": 3,
      "studentName": "Lê Thu Hà",
      "submittedAt": "2026-10-05",
      "content": "Tập trung quảng cáo Facebook và minigame chia sẻ bài viết trên fanpage trường.",
      "status": "graded",
      "score": 6.5,
      "feedback": "Cần thêm mục tiêu đo lường cụ thể (lượt tiếp cận, chuyển đổi)."
    }
  ]
};

