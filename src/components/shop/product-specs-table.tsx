import { cn } from "@/lib/utils";

type ProductSpecsTableProps = {
  specs: Record<string, string>;
  className?: string;
};

export function ProductSpecsTable({
  specs,
  className,
}: ProductSpecsTableProps) {
  const entries = Object.entries(specs).filter(
    ([key]) => key.trim().length > 0,
  );

  if (entries.length === 0) return null;

  return (
    <section
      aria-labelledby="product-specs-heading"
      className={cn("min-w-0", className)}
    >
      <p className="flex items-center gap-3 font-mono text-[0.65rem] font-medium tracking-[0.22em] text-primary">
        <span aria-hidden="true" className="h-px w-6 shrink-0 bg-champagne" />
        THÔNG SỐ
      </p>
      <h2
        id="product-specs-heading"
        className="mt-3 font-display text-3xl leading-tight font-medium tracking-[-0.02em] text-foreground sm:text-4xl"
      >
        Thông số kỹ thuật
      </h2>
      <table className="mt-6 w-full table-fixed border-collapse border-t border-border text-left align-top font-mono text-[0.8rem] leading-6 sm:text-sm">
        <caption className="sr-only">
          Bảng thông số kỹ thuật chi tiết của sản phẩm
        </caption>
        <tbody>
          {entries.map(([key, value]) => (
            <tr key={key} className="border-b border-border align-top">
              <th
                scope="row"
                className="w-[40%] py-3 pr-4 text-left align-top text-[0.7rem] font-medium tracking-[0.04em] break-words text-muted-foreground sm:text-xs"
              >
                {key}
              </th>
              <td className="py-3 align-top break-words text-foreground [overflow-wrap:anywhere]">
                {value.trim().length > 0 ? value : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
