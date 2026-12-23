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
import { categoryLabels, priorityLabels, senderName, timeAgo } from "@gmail-reader/shared/format";

export type { Category, Priority };
export { priorityLabels as PRIORITY_LABEL, timeAgo };

// One flat object per email: easier to use in the components than the nested server type.
export type Email = Classification & {
  id: string;
  receivedAt: string;
  sender: string;
  subject: string;
};

export type CategoryFilter = Category | "all";

// A Record, so TypeScript complains here if a category is added in shared/src/email.ts.
const categoryInfo: Record<Category, { label: string; icon: LucideIcon }> = {
  security: { label: categoryLabels.security, icon: Shield },
  expiring: { label: categoryLabels.expiring, icon: Clock },
  payment: { label: categoryLabels.payment, icon: CreditCard },
  action: { label: categoryLabels.action, icon: SquareCheck },
  delivery: { label: categoryLabels.delivery, icon: Package },
  restock: { label: categoryLabels.restock, icon: RotateCcw },
  coupon: { label: categoryLabels.coupon, icon: Ticket },
  other: { label: categoryLabels.other, icon: Mail },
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

export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

// Tells screen readers which language to use for the text.
export function langOf(text: string): "el" | "en" {
  return /\p{Script=Greek}/u.test(text) ? "el" : "en";
}
