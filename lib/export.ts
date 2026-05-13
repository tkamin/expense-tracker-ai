"use client";

import { formatDate, formatCurrency } from "./format";
import type { ExpenseView } from "./types";

function downloadFile(
  content: string | Blob,
  filename: string,
  mimeType: string
): void {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportToCSV(
  expenses: ExpenseView[],
  filename?: string
): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const finalFilename =
    filename || `expenses-${new Date().toISOString().split("T")[0]}.csv`;
  downloadFile(csv, finalFilename, "text/csv;charset=utf-8;");
}

export function exportToJSON(
  expenses: ExpenseView[],
  filename?: string
): void {
  const data = {
    exportDate: new Date().toISOString(),
    totalExpenses: expenses.length,
    totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
    expenses: expenses.map((e) => ({
      date: e.date,
      category: e.category,
      description: e.description,
      amount: e.amount,
    })),
  };

  const json = JSON.stringify(data, null, 2);
  const finalFilename =
    filename || `expenses-${new Date().toISOString().split("T")[0]}.json`;
  downloadFile(json, finalFilename, "application/json;charset=utf-8;");
}

