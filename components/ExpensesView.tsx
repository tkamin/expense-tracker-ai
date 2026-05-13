"use client";

import { useMemo, useState } from "react";
import { Plus, Download } from "lucide-react";
import { exportToCSV } from "@/lib/export";
import { formatCurrency } from "@/lib/format";
import type { ExpenseView, Category } from "@/lib/types";
import { ExpenseFormModal } from "./ExpenseFormModal";
import { ExpenseFilters } from "./ExpenseFilters";
import { ExpenseList } from "./ExpenseList";
import { ConfirmDialog } from "./ConfirmDialog";
import { deleteExpense } from "@/lib/actions";

interface Props {
  expenses: ExpenseView[];
}

export function ExpensesView({ expenses }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseView | null>(null);
  const [deleting, setDeleting] = useState<ExpenseView | null>(null);
  const [deleteIsLoading, setDeleteIsLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (category !== "All" && e.category !== category) return false;
      if (from && e.date < from) return false;
      if (to && e.date > to) return false;
      if (
        search &&
        !e.description.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [expenses, search, category, from, to]);

  const filteredTotal = filtered.reduce((sum, e) => sum + e.amount, 0);

  function handleEdit(expense: ExpenseView) {
    setEditing(expense);
    setFormOpen(true);
  }

  function handleFormClose() {
    setFormOpen(false);
    setEditing(null);
  }

  async function handleConfirmDelete() {
    if (!deleting) return;
    setDeleteIsLoading(true);
    const result = await deleteExpense(deleting.id);
    setDeleteIsLoading(false);
    if (result.ok) {
      setDeleting(null);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Expenses
            </h1>
            <p className="mt-2 text-base text-slate-600">
              {filtered.length} {filtered.length === 1 ? "expense" : "expenses"} ·{" "}
              {formatCurrency(filteredTotal)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => exportToCSV(filtered)}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              Add Expense
            </button>
          </div>
        </div>

        <ExpenseFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          from={from}
          onFromChange={setFrom}
          to={to}
          onToChange={setTo}
        />

        <ExpenseList
          expenses={filtered}
          onEdit={handleEdit}
          onDelete={setDeleting}
        />
      </div>

      <ExpenseFormModal
        open={formOpen}
        onClose={handleFormClose}
        expense={editing}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Delete expense?"
        description="This action cannot be undone."
        destructive={true}
        isLoading={deleteIsLoading}
        onCancel={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
