import { clsx, type ClassValue } from "clsx";
import { createTailwindMerge } from "tailwind-merge";
import { classGroupConfig } from "./class-groups";

const mergeClasses = /* @__PURE__ */ createTailwindMerge(classGroupConfig);

export function cn(...inputs: ClassValue[]) {
  return mergeClasses(clsx(inputs));
}
