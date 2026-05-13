"use client";

import { formatDate, formatCurrency } from "./format";
import type { ExpenseView } from "./types";
import jsPDF from "jspdf";
import "jspdf-autotable";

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

export function exportToPDF(
  expenses: ExpenseView[],
  filename?: string
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;
  const contentWidth = pageWidth - 2 * margin;

  let yPosition = margin;

  doc.setFontSize(16);
  doc.text("Expense Report", margin, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.setTextColor(100);
  const exportDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  doc.text(`Generated on ${exportDate}`, margin, yPosition);
  yPosition += 8;

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  doc.setTextColor(0);
  doc.text(`Total Expenses: ${expenses.length}`, margin, yPosition);
  yPosition += 5;
  doc.text(`Total Amount: ${formatCurrency(totalAmount)}`, margin, yPosition);
  yPosition += 10;

  const tableData = expenses.map((e) => [
    formatDate(e.date),
    e.category,
    e.description.substring(0, 30),
    formatCurrency(e.amount),
  ]);

  const columnWidths = [25, 25, 60, 30];
  const headers = ["Date", "Category", "Description", "Amount"];

  (doc as any).autoTable({
    startY: yPosition,
    head: [headers],
    body: tableData,
    columnStyles: {
      0: { halign: "left" },
      1: { halign: "left" },
      2: { halign: "left" },
      3: { halign: "right" },
    },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: 255,
      fontSize: 10,
      fontStyle: "bold",
    },
    bodyStyles: { fontSize: 9 },
    margin: { left: margin, right: margin },
    didDrawPage: (data: any) => {
      doc.setFontSize(8);
      doc.setTextColor(150);
      const pageCount = (doc as any).internal.getNumberOfPages?.() || 1;
      const pageNum = data.pageNumber;
      doc.text(
        `Page ${pageNum} of ${pageCount}`,
        pageWidth - margin - 20,
        pageHeight - 10
      );
    },
  });

  const finalFilename =
    filename || `expenses-${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(finalFilename);
}
