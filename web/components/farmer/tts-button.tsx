"use client";

import { useEffect, useState } from "react";
import { SpeakerHigh, Stop } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

/** Đọc to kết quả bằng giọng tiếng Việt (Web Speech API — chạy offline trên máy). */
export function TtsButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  if (!supported) return null;

  function speakWithVoices(voices: SpeechSynthesisVoice[]) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "vi-VN";
    utterance.rate = 0.95;
    const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith("vi"));
    if (viVoice) {
      utterance.voice = viVoice;
    } else {
      console.warn(
        "Không tìm thấy giọng đọc tiếng Việt trên trình duyệt/máy này — sẽ đọc bằng giọng mặc định."
      );
    }
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    // Chrome nạp danh sách giọng đọc bất đồng bộ — getVoices() có thể trả
    // mảng rỗng ở lần gọi đầu tiên cho tới khi sự kiện voiceschanged bắn ra.
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) {
      window.speechSynthesis.onvoiceschanged = () =>
        speakWithVoices(window.speechSynthesis.getVoices());
    } else {
      speakWithVoices(voices);
    }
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
          <Stop weight="fill" className="mr-2 size-5" /> Dừng đọc
        </>
      ) : (
        <>
          <SpeakerHigh weight="fill" className="mr-2 size-5" /> Nghe kết quả
        </>
      )}
    </Button>
  );
}
