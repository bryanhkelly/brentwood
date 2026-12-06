import * as React from "react";
import { cn } from "../../lib/utils";
import { fieldControlClasses, textEntryClasses, standardControlHeight } from "./control-styles";

const Select = React.forwardRef<HTMLSelectElement, React.ComponentProps<"select">>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn("flex", standardControlHeight, fieldControlClasses, textEntryClasses, className)}
    {...props}
  />
));
Select.displayName = "Select";

export { Select };
