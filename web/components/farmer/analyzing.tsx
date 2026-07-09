"use client";

import { MaterialIcon } from "@/components/ui/material-icon";

export function Analyzing({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-6 pt-24 text-center">
      <span className="relative flex size-24 items-center justify-center">
        <span className="absolute size-24 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <MaterialIcon name="eco" filled className="text-[40px] text-primary" />
      </span>
      <p className="font-headline-md-mobile text-headline-md-mobile text-primary">
        {message}
      </p>
      <p className="font-body-md text-body-md text-on-surface-variant">
        Bác chờ một chút nhé…
      </p>
    </div>
  );
}
