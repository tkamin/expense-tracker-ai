"use client";

import { useEffect, useState, useTransition } from "react";
import { X } from "lucide-react";
import { CATEGORIES, type Category, type ExpenseView } from "@/lib/types";
import { createExpense, updateExpense } from "@/lib/actions";

interface Props {
  open: boolean;
  onClose: () => void;
  expense?: ExpenseView | null;
}

export function ExpenseFormModal({ open, onClose, expense }: Props) {
  const [isPending, startTransition] = useTransition();
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      if (expense) {
        setDate(expense.date.split("T")[0]);
        setAmount(String(expense.amount));
        setCategory(expense.category);
        setDescription(expense.description);
      } else {
        setDate(new Date().toISOString().split("T")[0]);
        setAmount("");
        setCategory("Food");
        setDescription("");
      }
      setErrors({});
    }
  }, [open, expense]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = expense
        ? await updateExpense(expense.id, { date, amount: Number(amount), category, description })
        : await createExpense({ date, amount: Number(amount), category, description });

      if (result.ok) {
        onClose();
      } else {
        setErrors(result.errors);
      }
    });
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            {expense ? "Edit Expense" : "Add Expense"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`w-full rounded-lg border px-3 py-2 text-sm ${
                errors.date
                  ? "border-red-300 bg-red-50"
                  : "border-slate-300"
              }`}
            />
            {errors.date && (
              <p className="mt-1 text-xs text-red-600">{errors.date}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={`w-full rounded-lg border px-3 py-2 text-sm ${
                errors.amount
                  ? "border-red-300 bg-red-50"
                  : "border-slate-300"
              }`}
            />
            {errors.amount && (
              <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What did you spend on?"
              className={`w-full rounded-lg border px-3 py-2 text-sm ${
                errors.description
                  ? "border-red-300 bg-red-50"
                  : "border-slate-300"
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>

          {errors.form && (
            <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
              {errors.form}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {isPending ? "..." : expense ? "Save Changes" : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
