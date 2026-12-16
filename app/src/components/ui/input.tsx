import * as React from "react";
import { cn } from "@/lib/utils";

/* Input primitive. Pass `aria-invalid="true"` to surface the error state, this
 * keeps validation logic in the form layer and the visual treatment in the
 * primitive, matching the rest of shadcn's data-attribute conventions. */
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-9 w-full min-w-0 rounded-md border border-transparent bg-muted px-3 py-1 text-sm transition-colors hover:border-input",
        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
        "placeholder:text-muted-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
        "disabled:cursor-not-allowed disabled:opacity-50",
        // Error state, driven by aria-invalid for a11y + visual consistency
        "aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:ring-danger",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };
