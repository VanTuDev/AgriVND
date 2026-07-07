"use client";

import { CircleNotch, Leaf } from "@phosphor-icons/react";

export function Analyzing({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-6 pt-20 text-center">
      <span className="relative flex size-24 items-center justify-center">
        <CircleNotch
          weight="bold"
          className="absolute size-24 animate-spin text-primary/30"
        />
        <Leaf weight="duotone" className="size-10 text-primary" />
      </span>
      <p className="text-xl font-semibold text-primary">{message}</p>
      <p className="text-muted-foreground">Bác chờ một chút nhé…</p>
    </div>
  );
}
