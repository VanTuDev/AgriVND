import { cn } from "@/lib/utils";

// Bảng dữ liệu đơn giản dùng chung cho các trang quản lý (mock phase).
export function DataTable({
  headers,
  rows,
  className,
}: {
  headers: string[];
  rows: (string | number | React.ReactNode)[][];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-lowest",
        className
      )}
    >
      <table className="w-full text-body-md text-on-surface">
        <thead className="border-b border-outline-variant bg-surface-container-low text-left">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-label-lg uppercase text-on-surface-variant"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-outline-variant hover:bg-surface-container-low/50">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
