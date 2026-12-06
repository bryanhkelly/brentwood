import {
  ArrowLeft,
  Bell,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ClipboardCheck,
  FileCheck,
  GraduationCap,
  House,
  LayoutDashboard,
  MapPin,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../../lib/utils";

/** One product vocabulary, independent of labels, routes, permissions and status. */
const productIcons = {
  home: House,
  overview: LayoutDashboard,
  organization: Building2,
  site: MapPin,
  people: Users,
  program: GraduationCap,
  class: BookOpen,
  session: CalendarClock,
  calendar: CalendarDays,
  assessment: ClipboardCheck,
  reporting: ChartNoAxesColumn,
  evidence: FileCheck,
  settings: Settings,
  notifications: Bell,
  add: Plus,
  edit: Pencil,
  search: Search,
  remove: Trash2,
  expand: ChevronDown,
  back: ArrowLeft,
} satisfies Record<string, LucideIcon>;

export type ProductIconName = keyof typeof productIcons;
export type ProductIconSize = "compact" | "standard" | "emphasis" | "prominent" | "display";
export const productIconNames = Object.keys(productIcons) as ProductIconName[];

const sizeClasses: Record<ProductIconSize, string> = {
  compact: "size-[var(--icon-size-compact)]",
  standard: "size-[var(--icon-size-standard)]",
  emphasis: "size-[var(--icon-size-emphasis)]",
  prominent: "size-[var(--icon-size-prominent)]",
  display: "size-[var(--icon-size-display)]",
};

/** Decorative product icon. Its adjacent label or interactive parent supplies the accessible name. */
export function ProductIcon({
  name,
  size = "standard",
  className,
}: {
  name: ProductIconName;
  size?: ProductIconSize;
  className?: string;
}) {
  const Icon = productIcons[name];
  return (
    <Icon
      aria-hidden="true"
      focusable="false"
      data-product-icon={name}
      strokeWidth={size === "prominent" || size === "display" ? 1.5 : 2}
      className={cn("shrink-0", sizeClasses[size], name === "back" && "rtl:-scale-x-100", className)}
    />
  );
}
