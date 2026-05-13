import { Wallet } from "lucide-react";
import Link from "next/link";

export function EmptyState() {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-8 py-16">
      <div className="text-center">
        <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-200">
          <Wallet className="h-6 w-6 text-slate-600" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">
          No expenses yet
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Start tracking your spending by adding your first expense.
        </p>
        <Link
          href="/expenses"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Add your first expense
        </Link>
      </div>
    </div>
  );
}
