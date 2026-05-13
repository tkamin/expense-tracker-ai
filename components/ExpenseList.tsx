"use client";

import { Pencil, Trash2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryBadge } from "./CategoryBadge";
import type { ExpenseView } from "@/lib/types";

interface Props {
  expenses: ExpenseView[];
  onEdit: (expense: ExpenseView) => void;
  onDelete: (expense: ExpenseView) => void;
}

export function ExpenseList({ expenses, onEdit, onDelete }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-slate-500">No expenses found.</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden sm:block rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-slate-900">
                Date
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-900">
                Description
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-900">
                Category
              </th>
              <th className="px-6 py-3 text-right font-semibold text-slate-900">
                Amount
              </th>
              <th className="px-6 py-3 text-right font-semibold text-slate-900">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr
                key={e.id}
                className="border-t border-slate-100 hover:bg-slate-50"
              >
                <td className="px-6 py-3 text-slate-900">
                  {formatDate(e.date)}
                </td>
                <td className="px-6 py-3 text-slate-900">{e.description}</td>
                <td className="px-6 py-3">
                  <CategoryBadge category={e.category} />
                </td>
                <td className="px-6 py-3 text-right font-semibold text-slate-900">
                  {formatCurrency(e.amount)}
                </td>
                <td className="px-6 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(e)}
                      className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(e)}
                      className="rounded-lg p-2 text-slate-600 hover:bg-red-100 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="sm:hidden space-y-3">
        {expenses.map((e) => (
          <div
            key={e.id}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="font-medium text-slate-900">{e.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <CategoryBadge category={e.category} />
                  <span className="text-xs text-slate-500">
                    {formatDate(e.date)}
                  </span>
                </div>
              </div>
              <p className="text-lg font-semibold text-slate-900">
                {formatCurrency(e.amount)}
              </p>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => onEdit(e)}
                className="flex-1 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
              >
                <Pencil className="inline-block mr-1 h-3 w-3" /> Edit
              </button>
              <button
                onClick={() => onDelete(e)}
                className="flex-1 rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-200"
              >
                <Trash2 className="inline-block mr-1 h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
