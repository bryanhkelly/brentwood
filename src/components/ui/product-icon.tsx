import {
  Accessibility,
  Bookmark,
  BookmarkCheck,
  Share2,
  Maximize2,
  Minimize2,
  CircleHelp,
  Check,
  Circle,
  X,
  ArrowLeft,
  CreditCard,
  Globe,
  LogOut,
  MessageCircle,
  Palette,
  Plug,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserRound,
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
  Video,
  ClipboardList,
  FileQuestionMark,
  Flag,
  Handshake,
  MessagesSquare,
  NotebookPen,
  Presentation,
  Star,
  Award,
  ChevronRight,
  FileText,
  Save,
  Send,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { foundationClassName } from "../../lib/foundation-style";

/** One product vocabulary, independent of labels, routes, permissions and status. */
const productIcons = {
  accessibility: Accessibility,
  user: UserRound,
  security: ShieldCheck,
  appearance: Palette,
  language: Globe,
  communication: MessageCircle,
  integrations: Plug,
  billing: CreditCard,
  ai: Sparkles,
  signOut: LogOut,
  reset: RefreshCw,
  home: House,
  overview: LayoutDashboard,
  organization: Building2,
  site: MapPin,
  people: Users,
  program: GraduationCap,
  class: BookOpen,
  help: CircleHelp,
  close: X,
  check: Check,
  circle: Circle,
  session: CalendarClock,
  calendar: CalendarDays,
  assessment: ClipboardCheck,
  video: Video,
  assignment: ClipboardList,
  quiz: FileQuestionMark,
  milestone: Flag,
  officeHours: MessagesSquare,
  workshop: Presentation,
  studyGroup: NotebookPen,
  conference: Handshake,
  observance: Star,
  reporting: ChartNoAxesColumn,
  evidence: FileCheck,
  settings: Settings,
  notifications: Bell,
  add: Plus,
  edit: Pencil,
  search: Search,
  favorite: Bookmark,
  favorited: BookmarkCheck,
  share: Share2,
  focus: Maximize2,
  unfocus: Minimize2,
  remove: Trash2,
  expand: ChevronDown,
  back: ArrowLeft,
  document: FileText,
  points: Award,
  save: Save,
  forward: ChevronRight,
  send: Send,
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
  /** Composition only (color, visibility, rotation). Size comes from the canonical icon-size tokens. */
  className?: string;
}) {
  const Icon = productIcons[name];
  return (
    <Icon
      aria-hidden="true"
      focusable="false"
      data-product-icon={name}
      strokeWidth={size === "prominent" || size === "display" ? 1.5 : 2}
      className={cn(
        "shrink-0",
        sizeClasses[size],
        (name === "back" || name === "forward") && "rtl:-scale-x-100",
        foundationClassName("ProductIcon", className),
      )}
    />
  );
}
