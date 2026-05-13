"use client";

import { useState, useMemo, useTransition } from "react";
import { X, Download, FileText } from "lucide-react";
import { CATEGORIES, type Category, type ExpenseView } from "@/lib/types";
import { exportToCSV, exportToJSON, exportToPDF } from "@/lib/export";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryBadge } from "./CategoryBadge";

type ExportFormat = "csv" | "json" | "pdf";

interface Props {
  open: boolean;
  onClose: () => void;
  expenses: ExpenseView[];
}

export function AdvancedExportModal({ open, onClose, expenses }: Props) {
  const [isPending, startTransition] = useTransition();
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [filename, setFilename] = useState(
    `expenses-${new Date().toISOString().split("T")[0]}`
  );

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(
    new Set(CATEGORIES)
  );

  const toggleCategory = (category: Category) => {
    const newSet = new Set(selectedCategories);
    if (newSet.has(category)) {
      newSet.delete(category);
    } else {
      newSet.add(category);
    }
    setSelectedCategories(newSet);
  };

  const selectAllCategories = () => {
    setSelectedCategories(new Set(CATEGORIES));
  };

  const clearAllCategories = () => {
    setSelectedCategories(new Set());
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const expenseDate = e.date.substring(0, 10);
      if (fromDate && expenseDate < fromDate) return false;
      if (toDate && expenseDate > toDate) return false;
      if (!selectedCategories.has(e.category)) return false;
      return true;
    });
  }, [expenses, fromDate, toDate, selectedCategories]);

  const totalAmount = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const preview = filteredExpenses.slice(0, 5);

  const getFileExtension = (): string => {
    if (format === "csv") return ".csv";
    if (format === "json") return ".json";
    return ".pdf";
  };

  const handleExport = () => {
    const trimmedFilename = filename.trim();
    if (!trimmedFilename) {
      alert("Please enter a filename");
      return;
    }

    startTransition(async () => {
      const fullFilename = trimmedFilename.endsWith(getFileExtension())
        ? trimmedFilename
        : trimmedFilename + getFileExtension();

      if (format === "csv") {
        exportToCSV(filteredExpenses, fullFilename);
      } else if (format === "json") {
        exportToJSON(filteredExpenses, fullFilename);
      } else if (format === "pdf") {
        exportToPDF(filteredExpenses, fullFilename);
      }

      setTimeout(() => onClose(), 300);
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Advanced Export
          </h2>
          <button
            onClick={onClose}
            disabled={isPending}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Export Format */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-3">
              Export Format
            </label>
            <div className="grid grid-cols-3 gap-3">
              {["csv", "json", "pdf"].map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setFormat(fmt as ExportFormat)}
                  disabled={isPending}
                  className={`rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all disabled:opacity-50 ${
                    format === fmt
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <FileText className="inline-block h-4 w-4 mr-2" />
                  {fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Filename */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Filename
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                disabled={isPending}
                placeholder="expenses-2026-05-13"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
              />
              <span className="inline-flex items-center px-3 py-2 bg-slate-100 text-slate-600 text-sm rounded-lg">
                {getFileExtension()}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Extension will be added automatically
            </p>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                From Date (optional)
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                disabled={isPending}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                To Date (optional)
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                disabled={isPending}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
              />
            </div>
          </div>

          {/* Categories */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-semibold text-slate-900">
                Categories
              </label>
              <div className="flex gap-2">
                <button
                  onClick={selectAllCategories}
                  disabled={isPending}
                  className="text-xs text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
                >
                  Select All
                </button>
                <button
                  onClick={clearAllCategories}
                  disabled={isPending}
                  className="text-xs text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
                >
                  Clear All
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 p-2 cursor-pointer hover:bg-slate-50 disabled:opacity-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.has(cat)}
                    onChange={() => toggleCategory(cat)}
                    disabled={isPending}
                    className="rounded"
                  />
                  <span className="text-sm text-slate-700">{cat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Warning if no categories selected */}
          {selectedCategories.size === 0 && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3">
              <p className="text-sm text-yellow-800">
                ⚠️ No categories selected. Export will be empty. Please select at least one category.
              </p>
            </div>
          )}

          {/* Preview */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-3">
              Preview {filteredExpenses.length > 5 ? `(showing 5 of ${filteredExpenses.length})` : ""}
            </label>
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              {preview.length === 0 ? (
                <div className="bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                  {selectedCategories.size === 0
                    ? "No categories selected"
                    : "No expenses match your filters"}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium text-slate-900">
                          Date
                        </th>
                        <th className="px-4 py-2 text-left font-medium text-slate-900">
                          Category
                        </th>
                        <th className="px-4 py-2 text-left font-medium text-slate-900">
                          Description
                        </th>
                        <th className="px-4 py-2 text-right font-medium text-slate-900">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.map((e) => (
                        <tr key={e.id} className="border-t border-slate-100">
                          <td className="px-4 py-2 text-slate-900">
                            {formatDate(e.date)}
                          </td>
                          <td className="px-4 py-2">
                            <CategoryBadge category={e.category} />
                          </td>
                          <td className="px-4 py-2 text-slate-700">
                            {e.description.substring(0, 40)}
                          </td>
                          <td className="px-4 py-2 text-right font-medium text-slate-900">
                            {formatCurrency(e.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4">
            <div>
              <p className="text-xs font-medium text-slate-600 uppercase">
                Total Records
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {filteredExpenses.length}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 uppercase">
                Total Amount
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {formatCurrency(totalAmount)}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4 bg-slate-50">
          <button
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={
              isPending ||
              filteredExpenses.length === 0 ||
              selectedCategories.size === 0 ||
              !filename.trim()
            }
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {isPending ? "Exporting..." : "Export"}
          </button>
        </div>
      </div>
    </div>
  );
}
