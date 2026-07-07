// Danh sách loại cây dùng chung cho cả client và server (không kéo theo
// mock-data vào server bundle). Khớp enum CropType trong Prisma.
export const CROP_TYPES = ["RICE", "COFFEE", "DURIAN"] as const;
export type CropType = (typeof CROP_TYPES)[number];

export function isCropType(value: unknown): value is CropType {
  return typeof value === "string" && CROP_TYPES.includes(value as CropType);
}
