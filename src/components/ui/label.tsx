"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/utils";
import { foundationClassName, foundationStyle } from "../../lib/foundation-style";

const labelVariants = cva("v7-type peer-disabled:cursor-not-allowed peer-disabled:opacity-70");

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, style, ...props }, ref) => (
  <LabelPrimitive.Root
    {...props}
    ref={ref}
    className={cn(labelVariants(), foundationClassName("Label", className))}
    style={foundationStyle("Label", style)}
    data-type="label"
    data-tone={undefined}
    data-weight={undefined}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
