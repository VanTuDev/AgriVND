# AgriViet — Hệ sinh thái Nông nghiệp số & AI Chẩn đoán

> Bản thiết kế đầy đủ: [Readme.txt](Readme.txt) (spec gốc, tiếng Việt).

Monorepo gồm 2 service, chạy **local, không cần Docker**:

| Thư mục | Stack | Vai trò |
|---|---|---|
| `web/` | Next.js 14 (App Router), Prisma 6, Tailwind 3, shadcn/ui (v3 style) | Farmer PWA + Admin dashboard + API routes |
| `ai/` | Python FastAPI, PyTorch, Gemini Vision | Chẩn đoán bệnh cây (cà phê: model cục bộ; sầu riêng/lúa: Gemini), phân tích đất, lọc ảnh |

Database + storage: **Supabase** (Postgres cloud, đã kết nối sẵn — không cần cài Postgres local).

---

## 0. Yêu cầu máy

- **Git**
- **Node.js 18+** (kèm npm) — cho `web/`
- **Miniconda/Anaconda** — cho `ai/` (bắt buộc dùng **Python 3.11**, xem lý do ở mục 3)
- Windows/macOS/Linux đều chạy được; các lệnh dưới đây viết cho **PowerShell (Windows)**.

## 1. Clone + biến môi trường

```powershell
git clone <repo-url> AgriVND
cd AgriVND
```

Hai file `.env` chứa secret nên **không nằm trong git** — copy từ mẫu rồi tự điền:

```powershell
Copy-Item web\.env.example web\.env
Copy-Item ai\.env.example ai\.env
```

Điền vào `web\.env`:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL` — lấy ở Supabase Dashboard → Project Settings → API (project đang dùng: `xhowgmuijxvpdmfnlkvi`, khu vực `ap-southeast-1`)
- `DATABASE_URL`, `DIRECT_URL` — Supabase Dashboard → Project Settings → Database → Connection string (nhớ mã hoá `@` trong mật khẩu thành `%40`)
- `NEXTAUTH_SECRET` — chuỗi ngẫu nhiên bất kỳ

Điền vào `ai\.env`:
- `GEMINI_API_KEY` — lấy miễn phí tại https://aistudio.google.com/apikey (dùng model `gemini-2.5-flash`)
- Các biến còn lại (`REDIS_URL`, `MINIO_*`) để nguyên giá trị mẫu — hiện không có code nào thực sự dùng tới, không cần chạy Redis/MinIO thật.

> Nếu bạn đã có 2 file `.env` này ở máy cũ, đơn giản nhất là copy nguyên file sang máy mới (qua USB/zip riêng, **không** đưa qua git).

## 2. Cài đặt Web (`web/`)

```powershell
cd web
npm install
npx prisma generate
```

**Không chạy `npx prisma migrate dev`** trên máy mới — schema đã đồng bộ sẵn với Supabase. Nếu sau này cần thêm bảng/cột mới:
- Sửa `prisma/schema.prisma`
- Chạy `npx prisma db push` (an toàn, không xoá data)
- **Tuyệt đối không** chạy `prisma migrate reset` — sẽ xoá sạch dữ liệu Supabase thật.

## 3. Cài đặt AI service (`ai/`)

AI service **bắt buộc Python 3.11** (khớp với Dockerfile hiện tại). Dùng conda để có đúng bản Python mà không ảnh hưởng Python hệ thống:

```powershell
conda create -n agriviet-ai python=3.11 -y
conda run -n agriviet-ai pip install -r ai\requirements.txt
```

Chỉ cần cài thêm `ai\training\requirements-train.txt` nếu bạn muốn **train lại** model (xem mục 5), không cần cho việc chạy app bình thường.

> **Lưu ý khi chạy lệnh dài trong conda:** `conda run -n agriviet-ai <cmd>` gộp toàn bộ output rồi in ra 1 lần khi lệnh con kết thúc (không stream real-time), và bản thân `conda run` có thể tự crash khi in ký tự Unicode ra console Windows (lỗi `UnicodeEncodeError` với codec cp1252). Cách né: gọi thẳng
> `C:\Users\<user>\miniconda3\envs\agriviet-ai\python.exe` thay vì qua `conda run`.

## 4. Model chẩn đoán cà phê (đã có sẵn trong git)

`ai/models/coffee_disease_v1.pt` (PyTorch state_dict, model federated learning
train từ dataset Combined Coffee Dataset/Kaggle) và
`ai/models/coffee_disease_labels.json` **đã được commit vào git** — máy mới clone về là chạy được ngay, không cần train lại hay copy tay gì thêm.

## 5. Chạy hệ thống

Xem [Run.md](Run.md) — 2 terminal, web (`npm run dev`, port 3000) + AI service (dùng conda env `agriviet-ai`, port 8000).

Kiểm tra AI service chạy đúng:
```powershell
Invoke-RestMethod http://localhost:8000/api/v1/health
```
Kỳ vọng: `model_loaded: true` (model cà phê cục bộ đã load), `llm_fallback_enabled: true` (có Gemini key).

- Farmer app: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin
- AI Swagger docs: http://localhost:8000/docs

### Xem trên điện thoại (cùng WiFi)

Cả 2 server nghe trên `0.0.0.0`. Mở trên điện thoại: `http://<IP-máy-tính>:3000`
(xem IP bằng `ipconfig`). Nếu điện thoại không vào được, mở PowerShell **Run as Administrator** một lần:

```powershell
netsh advfirewall firewall add rule name="AgriViet Dev 3000" dir=in action=allow protocol=TCP localport=3000 profile=private
netsh advfirewall firewall add rule name="AgriViet Dev 8000" dir=in action=allow protocol=TCP localport=8000 profile=private
```

## 6. Train lại model cà phê (tuỳ chọn — không cần cho việc chạy app)

Model production dùng **federated learning** (Flower/FedAvg, 10 client mô
phỏng, dữ liệu chia non-IID) trên một CNN nhỏ train từ đầu (không transfer
learning). Dataset ảnh gốc (Combined Coffee Dataset/Kaggle, ~70k ảnh, ~3.6GB)
**không nằm trong git** — tải qua `kagglehub` (cache tự động ở
`~/.cache/kagglehub/`, không cần Kaggle API token cho dataset public này) khi
chạy script lần đầu. Nếu cần train lại:

1. Cài thêm deps training: `conda run -n agriviet-ai pip install -r ai\training\requirements-train.txt`
2. (Tuỳ chọn) Train baseline tập trung để so sánh: `python ai\training\train_centralized.py` — ghi `ai/training/artifacts/centralized_model.pth` + `ai/training/results_centralized.txt`.
3. Train federated (model dùng cho production): `python ai\training\train_federated.py` — mô phỏng 10 client, FedAvg, 5 vòng x 20 epoch/vòng/client, ghi checkpoint mỗi vòng vào `ai/training/artifacts/federated_global_round{N}.pth`. **Chạy khá lâu trên máy không có GPU CUDA** (hàng chục phút tới vài giờ tuỳ CPU).
4. Đánh giá: `python ai\training\evaluate_federated.py` — confusion matrix trên test set toàn cục + từng client, ghi `ai/training/results_federated.txt`.
5. Xuất model production: `python ai\training\export_production_model.py` — lấy checkpoint vòng cuối, ghi đè `ai/models/coffee_disease_v1.pt` + `coffee_disease_labels.json`.
6. (Tuỳ chọn) Biểu đồ: `python ai\training\visualize.py`.

## Cấu trúc thư mục

```
AgriVND/
├── web/                        # Next.js
│   ├── app/(farmer)/           # PWA nông dân: trang chủ, scan, soil, history, rewards, shop, contribute, experts
│   ├── app/admin/              # Dashboard: dashboard, dataset, orders, coffee-price, products, experts, users
│   ├── app/api/                # API routes (diagnose proxy, admin actions, NextAuth)
│   ├── prisma/schema.prisma    # 11 models (Postgres/Supabase)
│   └── components/ui/          # Primitives viết tay theo style shadcn v3 (Tailwind 3)
├── ai/
│   ├── app/
│   │   ├── routers/            # health, diagnose, soil, filter
│   │   ├── services/           # inference (PyTorch cà phê), llm_vision (Gemini), disease_info, spam_filter
│   │   ├── models/             # Pydantic schemas
│   │   └── core/               # settings
│   ├── models/                 # coffee_disease_v1.pt + labels.json (đã commit)
│   └── training/                # coffee_dataset.py, train_centralized.py, train_federated.py,
│                                 # evaluate_federated.py, export_production_model.py, visualize.py,
│                                 # predict_cli.py (dataset ảnh KHÔNG commit, tải qua kagglehub)
└── Run.md                      # Lệnh chạy nhanh 2 service
```

## Trạng thái tính năng

- ✅ Chẩn đoán cà phê: model PyTorch cục bộ (federated learning, train từ Combined Coffee Dataset/Kaggle) chạy trước, rớt xuống Gemini Vision khi confidence thấp
- ✅ Chẩn đoán sầu riêng/lúa: Gemini Vision (chưa có model cục bộ riêng)
- ✅ Phân tích đất qua ảnh que thử pH: Gemini Vision
- ✅ Crowdsource ảnh bệnh: nông dân góp ảnh → admin duyệt → xuất dataset
- ✅ Giá cà phê hằng ngày: admin nhập tay, hiển thị trang chủ (chưa có nguồn API giá tự động đáng tin cậy)
- ⬜ Model cục bộ cho sầu riêng/lúa
- ⬜ Auth thật (hiện admin routes chưa có xác thực — có ghi chú TODO trong code)
- ⬜ Thanh toán VNPAY, đặt lịch chuyên gia thật
