import { makeId } from "@/lib/history";

// Định danh thiết bị ẩn danh (chưa có đăng nhập SĐT). Mỗi máy/trình duyệt
// một ID cố định trong localStorage — dùng để gắn lịch sử quét và ảnh
// đóng góp với một "người dùng" trong DB. Khi làm auth thật, gộp device
// user này vào tài khoản SĐT.
const DEVICE_KEY = "agriviet_device_id";

export function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = `dev_${makeId()}`;
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}
