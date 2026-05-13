"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "./db";
import type { ActionResult, Category, ExpenseInput } from "./types";
import { isCategory } from "./types";

function validateExpenseInput(data: unknown): ActionResult {
  if (typeof data !== "object" || data === null) {
    return { ok: false, errors: { form: "Invalid input" } };
  }

  const { date, amount, category, description } = data as Record<string, unknown>;
  const errors: Partial<Record<keyof ExpenseInput | "form", string>> = {};

  if (!date || typeof date !== "string") {
    errors.date = "Date is required";
  } else {
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      errors.date = "Invalid date";
    }
  }

  if (typeof amount !== "number" || amount <= 0 || !isFinite(amount)) {
    errors.amount = "Amount must be a positive number";
  }

  if (!isCategory(category)) {
    errors.category = "Invalid category";
  }

  if (!description || typeof description !== "string" || !description.trim()) {
    errors.description = "Description is required";
  } else if (description.length > 200) {
    errors.description = "Description must be under 200 characters";
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true };
}

export async function createExpense(input: unknown): Promise<ActionResult> {
  const validation = validateExpenseInput(input);
  if (!validation.ok) return validation;

  const { date, amount, category, description } = input as ExpenseInput;

  try {
    await prisma.expense.create({
      data: {
        date: new Date(date),
        amount,
        category,
        description: description.trim(),
      },
    });

    revalidatePath("/");
    revalidatePath("/expenses");
    return { ok: true };
  } catch (error) {
    return { ok: false, errors: { form: "Failed to create expense" } };
  }
}

export async function updateExpense(
  id: string,
  input: unknown
): Promise<ActionResult> {
  const validation = validateExpenseInput(input);
  if (!validation.ok) return validation;

  const { date, amount, category, description } = input as ExpenseInput;

  try {
    await prisma.expense.update({
      where: { id },
      data: {
        date: new Date(date),
        amount,
        category,
        description: description.trim(),
      },
    });

    revalidatePath("/");
    revalidatePath("/expenses");
    return { ok: true };
  } catch (error) {
    return { ok: false, errors: { form: "Failed to update expense" } };
  }
}

export async function deleteExpense(id: string): Promise<ActionResult> {
  try {
    await prisma.expense.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/expenses");
    return { ok: true };
  } catch (error) {
    return { ok: false, errors: { form: "Failed to delete expense" } };
  }
}
