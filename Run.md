Lệnh chạy hệ thống
Mở 2 cửa sổ terminal (PowerShell):

Terminal 1 — Web app:

cd E:\Project\AgriVND\web
npm run dev
Terminal 2 — AI service:

cd E:\Project\AgriVND\ai
C:\Users\Admin\miniconda3\envs\agriviet-ai\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

(Lưu ý: dùng env conda `agriviet-ai` (Python 3.11), không dùng .venv cũ (Python 3.14) nữa —
.venv không cài được TensorFlow/TFLite nên sẽ không load được model chẩn đoán cà phê cục bộ,
chỉ chạy được Gemini fallback.)
