export const CATEGORIES = [
  "Food",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

export interface ExpenseView {
  id: string;
  date: string;
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
}

export interface ExpenseInput {
  date: string;
  amount: number;
  category: Category;
  description: string;
}

export type ActionResult =
  | { ok: true }
  | { ok: false; errors: Partial<Record<keyof ExpenseInput | "form", string>> };
