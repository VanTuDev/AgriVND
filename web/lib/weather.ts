export type WeatherInfo = {
  temperature: number;
  label: string;
  advice: string;
  icon: string;
};

const WEATHER_CODE_MAP: Record<number, { label: string; icon: string; advice: string }> = {
  0: { label: "Trời quang", icon: "sunny", advice: "Thích hợp để bón phân và làm cỏ." },
  1: { label: "Ít mây", icon: "partly_cloudy_day", advice: "Thời tiết dễ chịu, thuận lợi ra đồng." },
  2: { label: "Có mây", icon: "partly_cloudy_day", advice: "Thời tiết dễ chịu, thuận lợi ra đồng." },
  3: { label: "Nhiều mây", icon: "cloud", advice: "Trời râm mát, phù hợp chăm sóc cây." },
  45: { label: "Sương mù", icon: "foggy", advice: "Tầm nhìn hạn chế, cẩn thận khi di chuyển." },
  48: { label: "Sương mù dày", icon: "foggy", advice: "Tầm nhìn hạn chế, cẩn thận khi di chuyển." },
  51: { label: "Mưa phùn nhẹ", icon: "rainy_light", advice: "Nên hoãn phun thuốc để tránh bị rửa trôi." },
  53: { label: "Mưa phùn", icon: "rainy_light", advice: "Nên hoãn phun thuốc để tránh bị rửa trôi." },
  55: { label: "Mưa phùn dày", icon: "rainy_light", advice: "Nên hoãn phun thuốc để tránh bị rửa trôi." },
  61: { label: "Mưa nhẹ", icon: "rainy", advice: "Nên hoãn phun thuốc, chú ý thoát nước vườn." },
  63: { label: "Mưa vừa", icon: "rainy", advice: "Nên hoãn phun thuốc, chú ý thoát nước vườn." },
  65: { label: "Mưa to", icon: "rainy", advice: "Hạn chế ra vườn, kiểm tra thoát nước." },
  66: { label: "Mưa đá nhẹ", icon: "weather_mix", advice: "Che chắn cây non, hạn chế ra vườn." },
  67: { label: "Mưa đá", icon: "weather_mix", advice: "Che chắn cây non, hạn chế ra vườn." },
  71: { label: "Tuyết nhẹ", icon: "weather_snowy", advice: "Giữ ấm cho cây trồng." },
  73: { label: "Tuyết vừa", icon: "weather_snowy", advice: "Giữ ấm cho cây trồng." },
  75: { label: "Tuyết to", icon: "weather_snowy", advice: "Giữ ấm cho cây trồng." },
  80: { label: "Mưa rào nhẹ", icon: "rainy", advice: "Theo dõi trời, mang áo mưa khi ra vườn." },
  81: { label: "Mưa rào", icon: "rainy", advice: "Theo dõi trời, mang áo mưa khi ra vườn." },
  82: { label: "Mưa rào to", icon: "rainy", advice: "Hạn chế ra vườn lúc mưa to." },
  95: { label: "Dông", icon: "thunderstorm", advice: "Tránh ra vườn khi có sấm sét." },
  96: { label: "Dông kèm mưa đá", icon: "thunderstorm", advice: "Tránh ra vườn khi có sấm sét." },
  99: { label: "Dông kèm mưa đá to", icon: "thunderstorm", advice: "Tránh ra vườn khi có sấm sét." },
};

export function describeWeatherCode(code: number, temperature: number): WeatherInfo {
  const entry = WEATHER_CODE_MAP[code] ?? {
    label: "Không rõ",
    icon: "device_thermostat",
    advice: "Theo dõi thời tiết trước khi ra vườn.",
  };
  return { temperature, label: entry.label, advice: entry.advice, icon: entry.icon };
}

export async function fetchWeather(latitude: number, longitude: number): Promise<WeatherInfo> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Không thể tải dữ liệu thời tiết.");
  const data = await res.json();
  const temperature = Math.round(data?.current?.temperature_2m);
  const code = data?.current?.weather_code;
  if (typeof temperature !== "number" || Number.isNaN(temperature) || typeof code !== "number") {
    throw new Error("Dữ liệu thời tiết không hợp lệ.");
  }
  return describeWeatherCode(code, temperature);
}

export async function fetchLocationName(latitude: number, longitude: number): Promise<string | null> {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=vi`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const district: string | undefined = data?.locality || data?.city;
  const province: string | undefined = data?.principalSubdivision;
  const parts = Array.from(new Set([district, province].filter(Boolean)));
  return parts.length ? parts.join(", ") : null;
}
