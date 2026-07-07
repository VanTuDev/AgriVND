import "server-only";

import { prisma } from "@/lib/prisma";

// Lấy (hoặc tạo) User ứng với một device id ẩn danh. Giai đoạn chưa có
// đăng nhập SĐT: lưu device id vào cột `phone` (đều là chuỗi unique) với
// tiền tố "dev_" để phân biệt. Khi làm auth thật, gộp các user "dev_*"
// này vào tài khoản SĐT tương ứng.
export async function getOrCreateDeviceUser(deviceId: string) {
  if (!deviceId || !deviceId.startsWith("dev_")) {
    throw new Error("deviceId không hợp lệ");
  }
  return prisma.user.upsert({
    where: { phone: deviceId },
    update: {},
    create: { phone: deviceId },
  });
}

export async function addPoints(userId: string, amount: number) {
  return prisma.user.update({
    where: { id: userId },
    data: { points: { increment: amount } },
  });
}
