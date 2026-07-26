Lệnh chạy hệ thống
Mở 2 cửa sổ terminal (PowerShell):

Terminal 1 — Web app:

cd D:\AgriVND\web
npm run dev

Terminal 2 — AI service:

cd D:\AgriVND\ai
D:\LIBRARY\MINICONDA\Conda\envs\agriviet-ai\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

(Lưu ý: dùng env conda `agriviet-ai` (Python 3.11), không dùng .venv cũ (Python 3.14) nữa —
.venv không cài được PyTorch bản pin trong ai\requirements.txt nên sẽ không load được model
chẩn đoán cà phê cục bộ, chỉ chạy được Gemini fallback.)

Kiểm tra sau khi chạy:
- Web: http://localhost:3000 (admin: http://localhost:3000/admin)
- AI service: http://localhost:8000/docs
- AI health check: Invoke-RestMethod http://localhost:8000/api/v1/health
  (kỳ vọng: model_loaded: true, llm_fallback_enabled: true)

Setup lần đầu trên máy mới (nếu chưa làm):
- web: npm install && npx prisma generate (cần web\.env, xem README.md)
- ai: conda create -n agriviet-ai python=3.11 -y
       D:\LIBRARY\MINICONDA\Conda\envs\agriviet-ai\python.exe -m pip install -r ai\requirements.txt
       (cần ai\.env, xem README.md)
