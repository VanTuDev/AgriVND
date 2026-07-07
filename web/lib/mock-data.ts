// Mock data cho giai đoạn chưa nối database — mọi màn hình đọc từ đây.
// Khi chuyển sang Prisma, thay các import này bằng query tương ứng.
// LƯU Ý: các type/enum ở đây phải khớp enum trong prisma/schema.prisma
// (CropType, Severity, OrderStatus…) để lúc nối SQL không phải sửa UI.

export type CropType = "RICE" | "COFFEE" | "DURIAN";
export type Severity = "LOW" | "MEDIUM" | "HIGH";
export type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "COMPLETED" | "CANCELLED";

/** Tên icon trong components/item-icon.tsx — không phải emoji. */
export type ItemIconName =
  | "pill"
  | "drop"
  | "test-tube"
  | "package"
  | "plant"
  | "chart"
  | "hat"
  | "shirt";

export const crops: {
  id: CropType;
  name: string;
  description: string;
}[] = [
  { id: "RICE", name: "Lúa", description: "Đạo ôn, bạc lá, đốm nâu…" },
  { id: "COFFEE", name: "Cà phê", description: "Gỉ sắt, khô cành, nấm hồng…" },
  { id: "DURIAN", name: "Sầu riêng", description: "Thán thư, xì mủ, cháy lá…" },
];

export interface DiagnosisResult {
  disease_name: string;
  confidence: number;
  severity: Severity;
  symptoms: string;
  treatment: string;
  recommended_products: { name: string; dosage: string }[];
  used_llm_fallback: boolean;
}

// Fallback khi AI service (cổng 8000) không chạy — app vẫn demo được trọn flow.
export const fallbackDiagnoses: Record<CropType, DiagnosisResult> = {
  RICE: {
    disease_name: "Đạo ôn lá (Rice Blast)",
    confidence: 0.92,
    severity: "HIGH",
    symptoms: "Vết bệnh hình thoi màu xám tro, viền nâu đậm trên phiến lá.",
    treatment:
      "Phun thuốc chứa hoạt chất Tricyclazole khi bệnh chớm xuất hiện; ngưng bón đạm, giữ mực nước ruộng ổn định.",
    recommended_products: [
      { name: "Beam 75WP", dosage: "0.4 kg/ha, phun 400 L nước" },
    ],
    used_llm_fallback: false,
  },
  COFFEE: {
    disease_name: "Gỉ sắt cà phê (Coffee Leaf Rust)",
    confidence: 0.88,
    severity: "MEDIUM",
    symptoms: "Đốm vàng cam ở mặt dưới lá, lá rụng sớm.",
    treatment:
      "Phun gốc đồng (Copper Oxychloride) định kỳ đầu mùa mưa; tỉa cành tạo thông thoáng.",
    recommended_products: [{ name: "Norshield 86.2WG", dosage: "2.5 kg/ha" }],
    used_llm_fallback: false,
  },
  DURIAN: {
    disease_name: "Thán thư sầu riêng (Anthracnose)",
    confidence: 0.85,
    severity: "MEDIUM",
    symptoms: "Đốm nâu lan từ mép lá vào trong, tâm vết bệnh khô xám.",
    treatment:
      "Cắt bỏ lá bệnh, phun Mancozeb hoặc Azoxystrobin; bón cân đối, tránh thừa đạm.",
    recommended_products: [{ name: "Amistar 250SC", dosage: "0.3 L/ha" }],
    used_llm_fallback: false,
  },
};

export interface SoilResult {
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  recommendation: string;
}

export const fallbackSoil: SoilResult = {
  ph: 5.8,
  nitrogen: 40,
  phosphorus: 25,
  potassium: 80,
  recommendation:
    "Đất hơi chua — bón vôi nông nghiệp 500 kg/ha trước khi bón lót; bổ sung phân lân nung chảy để cải thiện P.",
};

export const rewards: {
  id: string;
  name: string;
  points: number;
  icon: ItemIconName;
}[] = [
  { id: "hat", name: "Nón lá AgriViet", points: 100, icon: "hat" },
  { id: "shirt", name: "Áo thun AgriViet", points: 200, icon: "shirt" },
  { id: "kit", name: "Bộ kit thử đất + Bảng màu chuẩn", points: 300, icon: "test-tube" },
];

export const products: {
  id: string;
  name: string;
  price: number;
  unit: string;
  icon: ItemIconName;
  forDiseases: string[];
}[] = [
  {
    id: "p1",
    name: "Beam 75WP — đặc trị đạo ôn",
    price: 145000,
    unit: "gói 100g",
    icon: "pill",
    forDiseases: ["Đạo ôn lá (Rice Blast)"],
  },
  {
    id: "p2",
    name: "Norshield 86.2WG — gốc đồng",
    price: 230000,
    unit: "gói 1kg",
    icon: "drop",
    forDiseases: ["Gỉ sắt cà phê (Coffee Leaf Rust)"],
  },
  {
    id: "p3",
    name: "Amistar 250SC — trị thán thư",
    price: 320000,
    unit: "chai 250ml",
    icon: "test-tube",
    forDiseases: ["Thán thư sầu riêng (Anthracnose)"],
  },
  {
    id: "p4",
    name: "Vôi nông nghiệp cải tạo đất",
    price: 60000,
    unit: "bao 25kg",
    icon: "package",
    forDiseases: [],
  },
  {
    id: "p5",
    name: "Phân lân nung chảy Văn Điển",
    price: 185000,
    unit: "bao 50kg",
    icon: "plant",
    forDiseases: [],
  },
  {
    id: "p6",
    name: "Phân NPK 16-16-8 cân đối",
    price: 420000,
    unit: "bao 50kg",
    icon: "chart",
    forDiseases: [],
  },
];

export const experts = [
  {
    id: "e1",
    name: "KS. Nguyễn Văn Hòa",
    specialty: "Bệnh học cây lúa",
    region: "Đồng bằng sông Cửu Long",
    pricePerCall: 50000,
    rating: 4.9,
  },
  {
    id: "e2",
    name: "TS. Trần Thị Mai",
    specialty: "Cà phê & cây công nghiệp",
    region: "Tây Nguyên",
    pricePerCall: 80000,
    rating: 4.8,
  },
  {
    id: "e3",
    name: "KS. Lê Minh Tuấn",
    specialty: "Sầu riêng & cây ăn trái",
    region: "Miền Đông Nam Bộ",
    pricePerCall: 70000,
    rating: 4.7,
  },
];

// Hàng chờ duyệt ảnh crowdsource cho admin dashboard (ảnh = SVG placeholder).
export const pendingContributions = [
  { id: "c1", farmer: "0905***123", crop: "Lúa", submittedAt: "07:15 hôm nay", hue: 90 },
  { id: "c2", farmer: "0912***887", crop: "Sầu riêng", submittedAt: "06:40 hôm nay", hue: 120 },
  { id: "c3", farmer: "0987***456", crop: "Cà phê", submittedAt: "hôm qua", hue: 40 },
  { id: "c4", farmer: "0905***123", crop: "Lúa", submittedAt: "hôm qua", hue: 70 },
  { id: "c5", farmer: "0933***009", crop: "Sầu riêng", submittedAt: "2 ngày trước", hue: 150 },
];

export const diseaseLabels = [
  "Đạo ôn lá",
  "Bạc lá vi khuẩn",
  "Gỉ sắt cà phê",
  "Khô cành",
  "Thán thư sầu riêng",
  "Cháy lá",
  "Lá khỏe (không bệnh)",
];

export const mockOrders = [
  { id: "DH-1042", customer: "0905***123", total: 465000, status: "PAID", date: "05/07/2026" },
  { id: "DH-1041", customer: "0912***887", total: 230000, status: "SHIPPED", date: "04/07/2026" },
  { id: "DH-1040", customer: "0987***456", total: 740000, status: "PENDING", date: "04/07/2026" },
  { id: "DH-1039", customer: "0933***009", total: 145000, status: "COMPLETED", date: "02/07/2026" },
];

export const mockUsers = [
  { phone: "0905***123", name: "Nguyễn Văn An", province: "Quảng Nam", points: 240, scans: 18 },
  { phone: "0912***887", name: "Trần Thị Bình", province: "Đắk Lắk", points: 180, scans: 12 },
  { phone: "0987***456", name: "Lê Văn Cường", province: "Gia Lai", points: 90, scans: 7 },
  { phone: "0933***009", name: "Phạm Thị Dung", province: "Đà Nẵng", points: 320, scans: 25 },
];

export function formatVND(amount: number): string {
  return amount.toLocaleString("vi-VN") + " ₫";
}

// SVG placeholder lá cây cho ảnh crowdsource (offline, không cần ảnh thật).
export function leafPlaceholder(hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="hsl(${hue},35%,88%)"/><path d="M160 40 C 90 80, 80 170, 160 200 C 240 170, 230 80, 160 40 Z" fill="hsl(${hue},50%,45%)"/><line x1="160" y1="55" x2="160" y2="195" stroke="hsl(${hue},55%,30%)" stroke-width="4"/><circle cx="130" cy="110" r="9" fill="hsl(30,70%,45%)"/><circle cx="185" cy="140" r="7" fill="hsl(30,70%,40%)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
