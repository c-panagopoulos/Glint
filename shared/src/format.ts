import type { Category, Priority } from "./email.ts";

// Texts that the dashboard and the glasses write the same way.

export const categoryLabels: Record<Category, string> = {
  security: "Security",
  expiring: "Expiring",
  payment: "Payment",
  action: "Action",
  delivery: "Delivery",
  restock: "Back in stock",
  coupon: "Coupon",
  other: "Other",
};

export const priorityLabels: Record<Priority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

// "Maria <maria@example.com>" → "Maria"
export function senderName(from: string): string {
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
