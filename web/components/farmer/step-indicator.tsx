/** Chỉ báo bước "Bước 1/2" — giúp người dùng biết mình đang ở đâu. */
export function StepIndicator({
  current,
  total,
  labels,
}: {
  current: number;
  total: number;
  labels: string[];
}) {
  return (
    <div className="mb-8 mt-4">
      <div className="mb-2 flex items-end justify-between">
        <span className="font-label-lg text-label-lg uppercase tracking-wider text-primary">
          Tiến trình
        </span>
        <span className="font-label-lg text-label-lg text-on-surface-variant">
          Bước {current}/{total}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full border border-outline-variant/30 bg-surface-variant">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-center font-body-md text-body-md text-on-surface-variant">
        {labels[current - 1]}
      </p>
    </div>
  );
}
