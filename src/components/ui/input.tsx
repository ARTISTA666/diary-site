import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-9 w-full rounded-md border border-border bg-transparent px-3 py-1 text-sm outline-none transition-colors placeholder:text-muted focus:border-foreground/50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };
