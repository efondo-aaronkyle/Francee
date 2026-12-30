import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-3 whitespace-nowrap rounded-full font-sans text-[0.8rem] font-medium tracking-[0.14em] uppercase transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-50 cursor-pointer min-h-12 min-w-12",
  {
    variants: {
      variant: {
        quiet:
          "border border-[color-mix(in_srgb,var(--plum)_55%,transparent)] text-[var(--plum)] bg-transparent hover:bg-[var(--plum)] hover:border-[var(--plum)] hover:text-[var(--ivory)] px-8 py-3.5",
        solidLight:
          "border border-[var(--ivory)] bg-[var(--ivory)] text-[var(--plum)] hover:bg-[var(--champagne)] hover:border-[var(--champagne)] px-8 py-3.5 shadow-[0_10px_30px_-12px_color-mix(in_srgb,var(--gold)_48%,transparent)]",
        outlineLight:
          "border border-[color-mix(in_srgb,var(--white)_48%,transparent)] text-[var(--white)] bg-transparent hover:bg-[color-mix(in_srgb,var(--white)_10%,transparent)] hover:border-[var(--white)] px-8 py-3.5",
        textLight:
          "border-transparent bg-transparent text-[var(--lilac-mist)] underline underline-offset-[6px] decoration-[color-mix(in_srgb,var(--lilac-mist)_46%,transparent)] hover:text-[var(--white)] px-4 py-3",
        ghost:
          "border-transparent bg-transparent text-[var(--plum)] hover:bg-[color-mix(in_srgb,var(--lilac-mist)_40%,transparent)] px-4 py-2",
      },
      size: {
        default: "min-h-12",
        lg: "min-h-[3.4rem] text-[0.98rem] tracking-[0.04em] normal-case",
        pill: "min-h-11 px-4 text-[0.72rem] tracking-[0.1em] lowercase",
      },
    },
    defaultVariants: {
      variant: "quiet",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
