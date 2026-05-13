import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryBadge } from "./CategoryBadge";
import type { ExpenseView } from "@/lib/types";

export function RecentExpenses({ expenses }: { expenses: ExpenseView[] }) {
  const recent = expenses.slice(0, 5);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-900">
          Recent Expenses
        </h3>
        {expenses.length > 5 && (
          <Link
            href="/expenses"
            className="text-sm text-indigo-600 hover:text-indigo-500"
          >
            View all →
          </Link>
        )}
      </div>

      {recent.length === 0 ? (
        <p className="text-sm text-slate-500">No expenses yet.</p>
      ) : (
        <div className="space-y-3">
          {recent.map((e) => (
            <div
              key={e.id}
              className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 first:border-0 first:pt-0"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {e.description}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <CategoryBadge category={e.category} />
                  <span className="text-xs text-slate-500">
                    {formatDate(e.date)}
                  </span>
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {formatCurrency(e.amount)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
