import * as React from "react";
import { cn } from "@/lib/utils";

const Badge = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs text-muted",
      className,
    )}
    {...props}
  />
));
Badge.displayName = "Badge";

export { Badge };
