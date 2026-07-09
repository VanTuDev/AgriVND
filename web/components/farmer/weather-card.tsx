"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/material-icon";
import { fetchLocationName, fetchWeather, type WeatherInfo } from "@/lib/weather";

type Status = "loading" | "ready" | "denied" | "error";

export function WeatherCard() {
  const [status, setStatus] = useState<Status>("loading");
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);

  function requestLocation() {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const data = await fetchWeather(latitude, longitude);
          setWeather(data);
          setStatus("ready");
        } catch {
          setStatus("error");
          return;
        }
        try {
          setLocationName(await fetchLocationName(latitude, longitude));
        } catch {
          setLocationName(null);
        }
      },
      (err) => {
        setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "error");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  }

  useEffect(() => {
    requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === "loading") {
    return (
      <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary-container shadow-sm">
        <div className="flex items-center gap-2 text-white/80">
          <MaterialIcon name="progress_activity" className="animate-spin text-[20px]" />
          <span className="font-body-md text-body-md">Đang lấy thời tiết tại vị trí của bạn...</span>
        </div>
      </div>
    );
  }

  if (status === "denied" || status === "error") {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 text-center shadow-sm">
        <MaterialIcon name="location_off" className="text-[32px] text-on-surface-variant" />
        <p className="font-body-md text-body-md text-on-surface-variant">
          {status === "denied"
            ? "Bác chưa cho phép xem vị trí nên chưa hiển thị được thời tiết."
            : "Không lấy được dữ liệu thời tiết lúc này."}
        </p>
        <button
          onClick={requestLocation}
          className="rounded-full border border-primary px-4 py-2 font-label-lg text-label-lg text-primary transition-colors active:scale-95"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="relative h-48 overflow-hidden rounded-2xl bg-primary shadow-sm">
      <Image
        src="/icons/DuBaoThoiTiet.png"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="(max-width: 640px) 100vw, 640px"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-6">
        <p className="font-label-lg text-label-lg mb-1 flex items-center gap-1 text-white/80">
          <MaterialIcon name="location_on" className="text-[16px]" />
          {locationName ?? "Thời tiết hôm nay"}
        </p>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-headline-lg-mobile text-headline-lg-mobile text-white">
              {weather.temperature}°C • {weather.label}
            </h3>
            <p className="font-body-md text-body-md text-white/70">{weather.advice}</p>
          </div>
          <MaterialIcon name={weather.icon} className="text-[48px] text-white" />
        </div>
      </div>
    </div>
  );
}
