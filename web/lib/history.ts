// Lưu lịch sử quét + điểm thưởng vào localStorage (giai đoạn mock, chưa có DB).
// Khi nối database: thay module này bằng API calls, giữ nguyên interface.

import type { CropType, Severity } from "@/lib/mock-data";

export interface ScanRecord {
  id: string;
  scannedAt: string; // ISO
  crop: CropType;
  diseaseName: string;
  confidence: number;
  severity: Severity;
  thumbnail: string; // dataURL nhỏ
}

const HISTORY_KEY = "agriviet_history";
const POINTS_KEY = "agriviet_points";

/**
 * Sinh ID duy nhất. Không dùng thẳng crypto.randomUUID vì nó chỉ tồn tại
 * trên secure context (HTTPS/localhost) — điện thoại truy cập qua
 * http://192.168.x.x sẽ crash.
 */
export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getHistory(): ScanRecord[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addToHistory(record: ScanRecord): void {
  try {
    const history = [record, ...getHistory()].slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // localStorage đầy (QuotaExceeded): giữ 10 bản ghi mới nhất rồi thử lại.
    try {
      const trimmed = [record, ...getHistory()].slice(0, 10);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
    } catch {
      // Không lưu được lịch sử cũng không được chặn kết quả chẩn đoán.
    }
  }
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}

export function getPoints(): number {
  if (typeof window === "undefined") return 0;
  return Number(localStorage.getItem(POINTS_KEY) ?? "0");
}

export function addPoints(amount: number): number {
  const total = getPoints() + amount;
  localStorage.setItem(POINTS_KEY, String(total));
  return total;
}

/**
 * Thu nhỏ ảnh thành thumbnail dataURL để lưu localStorage không bị đầy.
 * Trả về chuỗi rỗng nếu trình duyệt không hỗ trợ — thumbnail là phụ,
 * không được chặn flow chẩn đoán.
 */
export async function makeThumbnail(
  file: File,
  maxSize = 160
): Promise<string> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = maxSize / Math.max(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.7);
  } catch {
    return "";
  }
}
