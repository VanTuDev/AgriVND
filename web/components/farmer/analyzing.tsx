"use client";

import { Loader2 } from "lucide-react";

export function Analyzing({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-6 pt-20 text-center">
      <Loader2 className="size-16 animate-spin text-primary" />
      <p className="text-xl font-semibold text-primary">{message}</p>
      <p className="text-muted-foreground">Bác chờ một chút nhé…</p>
    </div>
  );
}
