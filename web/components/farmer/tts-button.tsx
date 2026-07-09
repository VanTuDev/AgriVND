"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";

/** Đọc to kết quả bằng giọng tiếng Việt (Web Speech API — chạy offline trên máy). */
export function TtsButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  if (!supported) return null;

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "vi-VN";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <Button
      variant="outline"
      size="lg"
      className="h-14 w-full rounded-xl border-2 border-secondary font-body-lg text-body-lg text-secondary"
      onClick={toggle}
    >
      {speaking ? (
        <>
          <MaterialIcon name="stop" filled className="mr-2 text-[20px]" /> Dừng đọc
        </>
      ) : (
        <>
          <MaterialIcon name="volume_up" filled className="mr-2 text-[20px]" /> Nghe kết quả
        </>
      )}
    </Button>
  );
}
