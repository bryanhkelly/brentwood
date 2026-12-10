import * as React from "react";

import { cn } from "../../lib/utils";
import { fieldControlClasses, textEntryClasses, standardControlHeight, readOnlyTextClasses } from "./control-styles";

export interface InputProps extends React.ComponentProps<"input"> {
  /** Reserve space for a decorative icon positioned by the field wrapper. */
  leadingIconInset?: boolean;
  /** Larger monospaced entry for short pairing or access codes. */
  presentation?: "standard" | "code";
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, leadingIconInset = false, presentation = "standard", readOnly, ...props }, ref) => {
    return (
      <input
        type={type}
        readOnly={readOnly}
        className={cn(
          "v7-file-input flex file:border-0 file:bg-transparent file:text-foreground",
          standardControlHeight,
          fieldControlClasses,
          textEntryClasses,
          readOnly && readOnlyTextClasses,
          leadingIconInset && "ps-10",
          presentation === "code" && "v7-code-entry",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
