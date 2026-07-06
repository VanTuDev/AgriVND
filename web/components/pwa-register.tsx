"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // SW là tăng cường, không chặn app nếu đăng ký thất bại.
      });
    }
  }, []);

  return null;
}
