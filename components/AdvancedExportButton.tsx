"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { AdvancedExportModal } from "./AdvancedExportModal";
import type { ExpenseView } from "@/lib/types";

export function AdvancedExportButton({
  expenses,
}: {
  expenses: ExpenseView[];
}) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        disabled={expenses.length === 0}
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
      >
        <Download className="h-4 w-4" />
        Advanced Export
      </button>
      <AdvancedExportModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        expenses={expenses}
      />
    </>
  );
}
