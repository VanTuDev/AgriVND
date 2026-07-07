# AgriViet — Hệ sinh thái Nông nghiệp số & AI Chẩn đoán

> Bản thiết kế đầy đủ: [Readme.txt](Readme.txt) (spec gốc, tiếng Việt).

Monorepo gồm 2 service:

| Thư mục | Stack | Vai trò |
|---|---|---|
| `web/` | Next.js 14 (App Router), Prisma 6, Tailwind 3, shadcn/ui | Farmer PWA + Admin dashboard + API routes |
| `ai/` | Python FastAPI, Pillow/NumPy (TFLite + Claude Vision ở Phase 1+) | Chẩn đoán bệnh, phân tích đất, lọc ảnh |
| `infra/` | SQL init scripts | Khởi tạo Postgres (extensions) |

## Chạy local (không cần Docker)

### 1. Web (cổng 3000)

```bash
cd web
npm install
npx prisma generate
npm run dev
```

- Farmer app: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin

Lưu ý: các trang hiện tại chưa gọi database nên chưa cần Postgres.
Khi bắt đầu Phase 1 (cần DB), chạy Postgres qua Docker rồi
`npx prisma migrate dev` để tạo bảng.

### 2. AI service (cổng 8000)

```bash
cd ai
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --port 8000 --reload
```

- Swagger docs: http://localhost:8000/docs

### 3. Xem trên điện thoại (cùng WiFi)

Cả 2 server đã nghe trên mọi địa chỉ (`0.0.0.0`). Mở trên điện thoại:
`http://<IP-máy-tính>:3000` (xem IP bằng `ipconfig`, ví dụ `http://192.168.1.2:3000`).

Nếu điện thoại không vào được, mở PowerShell **Run as Administrator** một lần:

```powershell
netsh advfirewall firewall add rule name="AgriViet Dev 3000" dir=in action=allow protocol=TCP localport=3000 profile=private
netsh advfirewall firewall add rule name="AgriViet Dev 8000" dir=in action=allow protocol=TCP localport=8000 profile=private
```
- Endpoints: `POST /api/v1/diagnose`, `POST /api/v1/soil/analyze`,
  `POST /api/v1/filter/spam`, `GET /api/v1/health`

Diagnose/soil hiện trả **kết quả mock** (Phase 0); spam filter đã hoạt động
thật (kiểm tra độ sáng + độ nét).

## Chạy bằng Docker Compose (khi đã cài Docker Desktop)

```bash
docker compose up -d
```

Services: `web` (3000), `ai` (8000), `postgres` (5432), `minio` (9000/9001), `redis` (6379).

## Trạng thái các Phase

- ✅ **Phase 0 — Setup**: repo, Docker Compose, Prisma schema (10 model),
  skeleton Next.js (farmer + admin routes) & FastAPI (4 endpoint), auth stub,
  VNPAY webhook stub.
- ⬜ **Phase 1 — MVP**: TFLite Lúa/Cà phê, flow quét bệnh thật, admin duyệt
  ảnh crowdsource, E2E test.
- ⬜ **Phase 2**: Color calibration đất, shop, VNPAY, điểm thưởng.
- ⬜ **Phase 3**: TTS, PWA offline, booking chuyên gia.

## Cấu trúc thư mục

```
AgriVND/
├── docker-compose.yml
├── web/                  # Next.js
│   ├── app/(farmer)/     # PWA nông dân: scan, soil, history, rewards, shop, experts
│   ├── app/admin/        # Dashboard: dashboard, orders, experts, products, users
│   ├── app/api/          # NextAuth + VNPAY webhook
│   ├── prisma/           # schema.prisma (10 models)
│   └── components/ui/    # shadcn/ui (v3 style)
├── ai/                   # FastAPI
│   └── app/
│       ├── routers/      # health, diagnose, soil, filter
│       ├── services/     # inference (stub), calibration (stub), spam_filter (real)
│       ├── models/       # Pydantic schemas
│       └── core/         # settings
└── infra/postgres/init/  # SQL chạy lần đầu (unaccent, pg_trgm)
```
