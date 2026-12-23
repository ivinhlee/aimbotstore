import type { ReactNode } from "react";

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <section
      aria-label="Bộ lọc sản phẩm"
      className="border-y border-border bg-card px-4 py-4 sm:px-5"
    >
      {children}
    </section>
  );
}
