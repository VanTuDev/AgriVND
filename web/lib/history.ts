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

export function getHistory(): ScanRecord[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addToHistory(record: ScanRecord): void {
  const history = [record, ...getHistory()].slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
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

/** Thu nhỏ ảnh thành thumbnail dataURL để lưu localStorage không bị đầy. */
export async function makeThumbnail(
  file: File,
  maxSize = 160
): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = maxSize / Math.max(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}
