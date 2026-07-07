"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // Chỉ bật service worker ở production. Ở dev, SW cache trang cũ trong
    // khi code liên tục đổi → giao diện vỡ/không ăn CSS. Đồng thời gỡ SW
    // đã lỡ đăng ký trước đó trên máy dev.
    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => registration.unregister());
      });
      if ("caches" in window) {
        caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
      }
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // SW là tăng cường, không chặn app nếu đăng ký thất bại.
    });
  }, []);

  return null;
}
