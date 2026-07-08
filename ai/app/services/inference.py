"""TFLite inference (Đường 2 — chưa triển khai).

Phase hiện tại dùng Vision LLM (services/llm_vision.py) làm engine chẩn
đoán chính. Khi train xong model TFLite từ dataset crowdsource, phần
inference nhẹ sẽ đặt ở đây và chạy trước LLM (LLM chỉ dùng khi confidence
thấp). Không còn kết quả mock — hệ thống báo lỗi thật khi engine lỗi.
"""

TFLITE_LOADED = False  # flips to True in Phase TFLite when a real model ships
