	BẢN THIẾT KẾ DỰ ÁN: HỆ SINH THÁI NÔNG NGHIỆP SỐ & AI CHẨN ĐOÁN
Phiên bản: 2.0 — Cập nhật kiến trúc kỹ thuật chi tiết
Ngày cập nhật: 06/07/2026
Tên mã dự án: AgriViet

MỤC LỤC
1. Câu chuyện & Bối cảnh
2. Chiến lược Kinh doanh & Vận hành
3. Định nghĩa MVP & Phân pha
4. Kiến trúc Công nghệ Tổng thể
5. Chi tiết từng Service
6. Chuyên sâu: Kiến trúc Vision AI
7. Chiến lược Dữ liệu & Crowdsourcing
8. Thiết kế Database Schema
9. Luồng UX chính
10. Tích hợp Thanh toán
11. Kế hoạch Kiểm thử & Giám sát
12. Cấu trúc thư mục Codebase
13. Lộ trình triển khai

--------------------------------------------------

1. CÂU CHUYỆN & BỐI CẢNH
1.1. Thực trạng
Sầu riêng, Cà phê và Lúa là 3 trụ cột tỷ đô của nông nghiệp Việt Nam. Tuy nhiên, người nông dân thường đối mặt với rủi ro mất trắng do dịch bệnh và quản lý đất đai kém. Khi lá cây có dấu hiệu lạ, họ chủ yếu phán đoán bằng mắt thường hoặc kinh nghiệm truyền miệng, dẫn đến lạm dụng hoặc dùng sai thuốc bảo vệ thực vật — gây lãng phí chi phí và suy thoái đất.

1.2. Tầm nhìn sản phẩm
AgriViet AI không chỉ là công cụ "quét ảnh" mà là một "Kỹ sư Nông nghiệp bỏ túi". Hệ thống trao quyền cho nông dân tự chẩn đoán bệnh lý cây trồng tại chỗ, phân tích chất lượng đất, và cung cấp một phễu giải pháp khép kín — từ phát hiện bệnh đến mua đúng loại thuốc và liên hệ đúng chuyên gia.

1.3. Đối tượng mục tiêu
- Chính: Nông dân trồng Sầu riêng, Cà phê, Lúa tại Việt Nam (ưu tiên miền Trung và Tây Nguyên).
- Phụ: Kỹ sư nông nghiệp, đại lý vật tư nông nghiệp, HTX nông nghiệp.
- Đặc điểm người dùng: Nhiều người lớn tuổi, chưa quen smartphone, vùng nông thôn sóng yếu, thường xuyên ở ngoài trời nắng gắt.

--------------------------------------------------

2. CHIẾN LƯỢC KINH DOANH & VẬN HÀNH
Dự án không thu tiền từ việc tải app mà vận hành theo mô hình phễu bán hàng (Funnel) kết hợp chiến lược tạo lập dữ liệu cộng đồng.

2.1. Giai đoạn Thu hút (User Acquisition) — MIỄN PHÍ
- Cung cấp tính năng quét lá chẩn đoán bệnh hoàn toàn miễn phí.
- Phát động chiến dịch Gamified Crowdsourcing: Nông dân chụp ảnh lá bệnh chuẩn xác → tích điểm → đổi quà vật lý (áo thun, nón lá, bộ kit thử đất).
- Mục đích ngầm: Thu thập kho Dataset thực tế vô giá tại các vùng rẫy Việt Nam (đặc biệt Sầu riêng — chưa có dataset mã nguồn mở nào).
- Giới hạn vận hành MVP: Chiến dịch đổi quà vật lý tập trung thử nghiệm tại khu vực Đà Nẵng và các tỉnh miền Trung lân cận để tối ưu chi phí kho bãi.

2.2. Giai đoạn Dẫn dắt (Mid-Funnel) — BÁN KIT
- Bán các bộ Kit thử đất vật lý (giấy quỳ/đo pH) kèm Bảng màu chuẩn (Calibration Card) định danh riêng của nền tảng.
- Calibration Card vừa là công cụ kỹ thuật (chuẩn hóa màu cho AI), vừa là sản phẩm branded tạo nhận diện.

2.3. Giai đoạn Sinh lời (Monetization)
- E-commerce vật tư: Đề xuất và bán trực tiếp combo Phân bón & Thuốc đặc trị dựa trên kết quả quét bệnh AI + tình trạng đất.
- Dịch vụ tư vấn chuyên gia: Nông dân trả phí đặt lịch gọi Video/Chat với kỹ sư nông nghiệp cho các ca bệnh phức tạp.
- Dữ liệu (dài hạn): Dataset bệnh cây trồng Việt Nam sạch, được gán nhãn chuyên gia — có giá trị cấp phép (license) cho các viện nghiên cứu, công ty agri-tech.

--------------------------------------------------

3. ĐỊNH NGHĨA MVP & PHÂN PHA
3.1. MVP (Tháng 1–3) — Validate giá trị cốt lõi
Chỉ build 3 thứ ưu tiên P0:
- Quét lá → Chẩn đoán bệnh: Chụp ảnh lá → AI trả tên bệnh, độ tin cậy, mô tả triệu chứng.
- Đề xuất giải pháp: Dựa trên kết quả chẩn đoán → hiển thị phác đồ điều trị (thuốc gì, liều lượng, cách phun).
- Admin duyệt ảnh Crowdsource: Dashboard đơn giản để kỹ sư nông nghiệp duyệt/gán nhãn ảnh cộng đồng đóng góp.
(Chưa cần: giỏ hàng, thanh toán, booking chuyên gia, phân tích đất).

3.2. Phase 2 (Tháng 4–6) — Mở rộng funnel
- Tích hợp phân tích đất (Color Calibration + Kit thử).
- Hệ thống điểm thưởng Gamification.
- E-commerce đơn giản (đề xuất sản phẩm + thanh toán VNPAY).

3.3. Phase 3 (Tháng 7–9) — Monetize đầy đủ
- Booking chuyên gia (video/chat).
- Text-to-Speech đọc kết quả.
- PWA offline mode với Edge AI (TFLite trên trình duyệt qua TensorFlow.js).

--------------------------------------------------

4. KIẾN TRÚC CÔNG NGHỆ TỔNG THỂ
4.1. Nguyên tắc kiến trúc
- Local-first: Toàn bộ hệ thống chạy được trên máy dev bằng một lệnh duy nhất.
- AI tách riêng: Phần xử lý ảnh/ML dùng Python (hệ sinh thái CV/ML vượt trội), phần web dùng JavaScript/TypeScript.
- S3-compatible storage: Dùng MinIO local, chuyển sang AWS S3 hoặc GCS khi deploy mà không đổi code.
- Microservices nhẹ qua Docker Compose: Mỗi service scale độc lập, không phụ thuộc nhau.

4.2. Bản đồ Tech Stack
[DOCKER COMPOSE NETWORK]
- WEB SERVICE: Next.js 14 (App Router), Prisma ORM, shadcn/ui, Tailwind CSS. Phục vụ Farmer App (PWA), Admin Dashboard, API Routes.
- AI SERVICE: Python FastAPI, OpenCV, TensorFlow Lite, Claude API (Sonnet 4.6), Pillow.
- DATA LAYER: PostgreSQL 16+, MinIO (S3-compat), Redis 7+ (cache/queue).

4.3. Bảng quyết định Tech
- Frontend + BFF: Next.js 14+ (Gộp farmer app + admin + API routes, SSR/SSG linh hoạt)
- UI Library: shadcn/ui + Tailwind CSS (Dễ customize giao diện tương phản cao)
- ORM: Prisma 5+ (Type-safe, migration tự động)
- AI Engine: Python FastAPI 0.110+ (Async native, auto-gen docs)
- Computer Vision: OpenCV + Pillow + scikit-image 4.9+ (Xử lý ảnh, calibration)
- ML Runtime: TensorFlow Lite 2.16+ (Model nhẹ, inference nhanh)
- LLM Fallback: Claude API Sonnet 4.6 (Chi phí tốt, Vision quality cao)
- Database: PostgreSQL 16+ (Quan hệ rõ ràng, full-text search tiếng Việt)
- Storage & Cache: MinIO (S3-compatible) & Redis 7+ (Task queue, rate limiting)

--------------------------------------------------

5. CHI TIẾT TỪNG SERVICE
5.1. WEB SERVICE — Next.js 14
Vai trò: Phục vụ giao diện nông dân (PWA), admin dashboard, và xử lý toàn bộ logic nghiệp vụ CRUD.

Cấu trúc Route Groups:
app/
├── (farmer)/             # Layout riêng: tối giản, chống chói, font lớn
│   ├── page.tsx          # Trang chủ — nút "Quét ngay" nổi bật
│   ├── scan/             # Camera capture + Kết quả chẩn đoán chi tiết
│   ├── soil/             # Camera capture đất + Kết quả phân tích đất
│   ├── history/          # Lịch sử quét
│   ├── rewards/          # Điểm thưởng + đổi quà
│   ├── shop/             # E-commerce vật tư + giỏ hàng
│   └── experts/          # Đặt lịch chuyên gia
│
├── (admin)/              # Layout riêng: sidebar navigation
│   ├── dashboard/        # Tổng quan, duyệt ảnh crowdsource
│   ├── orders/           # Quản lý đơn hàng
│   ├── experts/          # Quản lý chuyên gia
│   ├── products/         # Quản lý sản phẩm
│   └── users/            # Quản lý người dùng
│
├── api/                  # API Routes (serverless functions)
│   ├── auth/             # NextAuth.js (Zalo/SĐT OTP)
│   └── webhooks/vnpay/   # IPN callback từ VNPAY

Quy tắc thiết kế UI cho Nông dân:
- Font size tối thiểu 18px, line-height 1.6. Nút bấm tối thiểu 48x48px.
- Contrast ratio WCAG AAA (7:1) — đọc được dưới nắng gắt. Màu chủ đạo: xanh lá đậm, cam cảnh báo.
- Tối đa 2 hành động mỗi màn hình.

5.2. AI SERVICE — Python FastAPI
Vai trò: Logic xử lý ảnh, inference ML, gọi LLM, color calibration.
Endpoints chính:
- POST /api/v1/diagnose: Nhận ảnh + loại cây. Trả về tên bệnh, độ tin cậy, mức độ, phác đồ điều trị, sản phẩm đề xuất. (TFLite fallback sang Claude).
- POST /api/v1/soil/analyze: Nhận ảnh giấy thử + kit_id. Trả về pH, NPK, đề xuất cải tạo.
- POST /api/v1/filter/spam: Loại bỏ ảnh rác (kiểm tra độ sáng, nét, classification).
- GET /api/v1/health: Kiểm tra trạng thái service.

5.3. DATA LAYER
- PostgreSQL 16+: Lưu User, Scans, Diagnoses, Orders, Products có quan hệ rõ ràng và tính toàn vẹn giao dịch.
- MinIO: Lưu ảnh quét (scans/), ảnh đất (soil/), ảnh cộng đồng (crowdsource/pending|approved|rejected), ảnh sản phẩm.
- Redis 7+: Cache kết quả AI, task queue xử lý ảnh batch.

--------------------------------------------------

6. CHUYÊN SÂU: KIẾN TRÚC VISION AI
6.1. Hybrid AI Architecture (Offline / Online)
- Edge AI (Offline): Model TFLite nhúng vào trình duyệt (TensorFlow.js). Phân tích real-time không cần mạng.
- Cloud AI (Online): API FastAPI chạy TFLite inference. Nếu confidence < 70% → Escalate sang Claude Sonnet 4.6 Vision API chẩn đoán chéo.

6.2. Thuật toán Color Calibration cho Đất
Bài toán: Khắc phục sai lệch màu do ánh sáng môi trường.
Giải pháp 6 bước:
1. Detect Calibration Card (OpenCV findContours, warpPerspective).
2. Extract Reference Patches (Trích xuất RGB từ 6 ô chuẩn).
3. Compute Color Correction Matrix (Thuật toán Least Squares).
4. Apply White Balance (Nhân ma trận lên toàn ảnh).
5. Extract Test Strip Color (Trích xuất màu giấy thử pH).
6. Map to Values (So sánh lookup table, nội suy kết quả).

--------------------------------------------------

7. CHIẾN LƯỢC DỮ LIỆU & CROWDSOURCING
- GĐ 1: Dùng dataset mở (PlantVillage, Kaggle) cho Lúa, Cà phê.
- GĐ 2 (Gamified Crowdsourcing): 
  Nông dân chụp ảnh → Anti-Spam Filter (loại 80% rác) → Admin duyệt (Next.js Dashboard) → Lưu vào Dataset + Cộng điểm nông dân.
- Phần thưởng: Nón lá (100 điểm), Áo thun (200 điểm), Kit thử đất (300 điểm).

--------------------------------------------------

8. THIẾT KẾ DATABASE SCHEMA (TÓM TẮT PRISMA)
- Users & Auth: Bảng User (SĐT, Điểm thưởng, Role).
- AI Diagnosis: Bảng Scan (Ảnh, CropType) 1-1 Bảng Diagnosis (Tên bệnh, Confidence, Phác đồ).
- Soil Analysis: Bảng SoilTest (pH, NPK, Ảnh).
- Crowdsourcing: Bảng Contribution (Ảnh, Status, LabeledDisease).
- E-commerce: Bảng Product, Order, OrderItem.
- Expert Booking: Bảng Expert, Booking.

--------------------------------------------------

9. LUỒNG UX CHÍNH
- Quét lá: [Trang chủ "QUÉT NGAY"] → [Camera/Upload] → [Chọn Cây] → [Phân tích (Loading)] → [Kết quả: Bệnh, Độ tin cậy, Nghe kết quả TTS].
- Onboarding: 3 màn hình vuốt trực quan với hình minh họa lớn (Chụp ảnh → Biết bệnh → Trị đúng). Không ép đăng ký ngay.

--------------------------------------------------

10. TÍCH HỢP THANH TOÁN (Phase 2)
Luồng VNPAY:
- Nông dân bấm "Thanh toán" → Next.js gọi VNPAY SDK tạo URL → Redirect cổng VNPAY → Nông dân quét QR qua app ngân hàng → VNPAY gọi IPN Callback (/api/webhooks/vnpay) → Cập nhật Order Status (PAID) → Redirect về trang Thành công.

--------------------------------------------------

11. KẾ HOẠCH KIỂM THỬ & GIÁM SÁT
- Unit/Integration/E2E: Vitest, Pytest, Supertest, Playwright.
- Load Test: k6 mô phỏng 1000 lượt quét đồng thời.
- Giám sát Production: Google Cloud Observability (theo dõi timeout/sóng yếu), Sentry (bắt lỗi Web & AI), Custom Dashboard đo lường tỷ lệ gọi LLM.

--------------------------------------------------

12. CẤU TRÚC THƯ MỤC CODEBASE
agri-ai/
├── docker-compose.yml
├── web/                 (Next.js App)
│   ├── app/(farmer)
│   ├── app/(admin)
│   ├── api/
│   ├── prisma/
│   └── components/
├── ai/                  (FastAPI App)
│   ├── app/routers/
│   ├── app/services/
│   └── app/models/
├── infra/               (Postgres, MinIO, Redis scripts)
└── docs/

--------------------------------------------------

13. LỘ TRÌNH TRIỂN KHAI
- Phase 0: Setup : Khởi tạo repo, Docker, Prisma, skeleton Next.js & FastAPI.
- Phase 1 (MVP): Train TFLite Lúa/Cà phê, API /diagnose, Web flow quét bệnh, Admin duyệt ảnh, Test E2E.
- Phase 2 : Color Calibration đất, Shop vật tư, Tích hợp VNPAY, Điểm thưởng. Deploy Cloud.
- Phase 3 : Text-to-speech, Offline mode PWA, Đặt lịch chuyên gia. Mở rộng dataset Sầu riêng.
Set up bộ soucre cho tôi
Chia ra từng giai đoạn mà làm, xong giai đoạn nào thì hỏi tôi có làm giai đoạn tiếp hay không ( tránh đốt token) 
Bạn sẽ được quyền auto accept tất cả