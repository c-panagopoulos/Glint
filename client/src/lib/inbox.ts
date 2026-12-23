import {
  Clock,
  CreditCard,
  Mail,
  Package,
  RotateCcw,
  Shield,
  SquareCheck,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { Category, Classification, ClassifiedEmail, Priority } from "@gmail-reader/shared";

export type { Category, Priority };

// One flat object per email: easier to use in the components than the nested server type.
export type Email = Classification & {
  id: string;
  receivedAt: string;
  sender: string;
  subject: string;
};

export type CategoryFilter = Category | "all";

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

// A Record, so TypeScript complains here if a category is added in shared/src/email.ts.
const categoryInfo: Record<Category, { label: string; icon: LucideIcon }> = {
  security: { label: "Security", icon: Shield },
  expiring: { label: "Expiring", icon: Clock },
  payment: { label: "Payment", icon: CreditCard },
  action: { label: "Action", icon: SquareCheck },
  delivery: { label: "Delivery", icon: Package },
  restock: { label: "Back in stock", icon: RotateCcw },
  coupon: { label: "Coupon", icon: Ticket },
  other: { label: "Other", icon: Mail },
};

export function getCategory(category: Category) {
  return categoryInfo[category];
}

export const CATEGORIES = (Object.keys(categoryInfo) as Category[]).map((id) => ({
  id,
  ...categoryInfo[id],
}));

export function toEmail({ id, from, subject, receivedAt, classification }: ClassifiedEmail): Email {
  return { id, subject, receivedAt, sender: senderName(from), ...classification };
}

// "Maria <maria@example.com>" → "Maria"
function senderName(from: string): string {
  const name = from.replace(/<[^<>]*>\s*$/, "").replaceAll('"', "").trim();
  return name || from;
}

// "5 min ago", "3 h ago", "2 d ago"
export function timeAgo(isoDate: string, now: number): string {
  const minutes = Math.floor((now - Date.parse(isoDate)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} d ago`;
}

export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

// Tells screen readers which language to use for the text.
export function langOf(text: string): "el" | "en" {
  return /\p{Script=Greek}/u.test(text) ? "el" : "en";
}
