import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-sans text-[0.72rem] font-medium tracking-[0.2em] uppercase transition-colors",
  {
    variants: {
      variant: {
        editorial:
          "border-[color-mix(in_srgb,var(--plum)_24%,transparent)] bg-[color-mix(in_srgb,var(--ivory)_85%,transparent)] text-[var(--plum)] backdrop-blur-sm",
        midnight:
          "border-[color-mix(in_srgb,var(--gold)_42%,transparent)] bg-[color-mix(in_srgb,var(--night)_60%,transparent)] text-[var(--champagne)] backdrop-blur-md",
      },
    },
    defaultVariants: {
      variant: "editorial",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
