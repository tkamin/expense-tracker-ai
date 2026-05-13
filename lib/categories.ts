import type { Category } from "./types";

export const CATEGORY_COLORS: Record<
  Category,
  { bg: string; text: string; hex: string }
> = {
  Food: { bg: "bg-orange-50", text: "text-orange-700", hex: "#f97316" },
  Transportation: { bg: "bg-blue-50", text: "text-blue-700", hex: "#3b82f6" },
  Entertainment: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    hex: "#a855f7",
  },
  Shopping: { bg: "bg-pink-50", text: "text-pink-700", hex: "#ec4899" },
  Bills: { bg: "bg-red-50", text: "text-red-700", hex: "#ef4444" },
  Other: { bg: "bg-slate-50", text: "text-slate-700", hex: "#64748b" },
};
