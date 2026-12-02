import * as React from "react";

import { cn } from "../../lib/utils";
import { fieldControlClasses, textEntryClasses, readOnlyTextClasses } from "./control-styles";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, readOnly, ...props }, ref) => (
    <textarea
      ref={ref}
      readOnly={readOnly}
      className={cn(
        "flex min-h-20 resize-y",
        fieldControlClasses,
        textEntryClasses,
        readOnly && readOnlyTextClasses,
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

export { Textarea };
