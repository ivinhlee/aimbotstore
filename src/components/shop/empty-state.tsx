import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  headingLevel?: "h2" | "h3";
  className?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  headingLevel = "h2",
  className,
}: EmptyStateProps) {
  const Heading = headingLevel;

  return (
    <div
      className={cn(
        "flex flex-col items-center border border-dashed border-border bg-card/60 px-6 py-12 text-center sm:py-16",
        className,
      )}
    >
      {Icon ? (
        <span
          aria-hidden="true"
          className="flex size-12 items-center justify-center border border-champagne/60 text-primary"
        >
          <Icon className="size-5" strokeWidth={1.5} />
        </span>
      ) : null}
      <Heading className="mt-5 max-w-xl font-display text-3xl leading-tight font-medium tracking-[-0.01em] text-foreground sm:text-4xl">
        {title}
      </Heading>
      {description ? (
        <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
          {description}
        </p>
      ) : null}
      {action ? (
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {action}
        </div>
      ) : null}
    </div>
  );
}
