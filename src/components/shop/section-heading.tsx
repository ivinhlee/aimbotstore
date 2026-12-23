import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type SectionHeadingAction = {
  href: string;
  label: string;
};

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: SectionHeadingAction;
  id?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  id,
  headingLevel = "h2",
  className,
}: SectionHeadingProps) {
  const Heading = headingLevel;

  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8",
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="flex items-center gap-3 font-mono text-[0.65rem] font-medium tracking-[0.22em] text-primary sm:text-xs">
            <span aria-hidden="true" className="h-px w-6 shrink-0 bg-champagne" />
            {eyebrow}
          </p>
        ) : null}
        <Heading
          id={id}
          className="mt-3 font-display text-4xl leading-[1.05] font-medium tracking-[-0.02em] text-foreground sm:text-5xl"
        >
          {title}
        </Heading>
        {description ? (
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-sm font-medium tracking-[0.02em] text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:self-auto"
        >
          {action.label}
          <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </Link>
      ) : null}
    </div>
  );
}
