import { Wallet, TrendingUp, Calendar, Tag } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import type { ExpenseView } from "@/lib/types";

export function SummaryCards({ expenses }: { expenses: ExpenseView[] }) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const now = new Date();
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthTotal = thisMonth.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});
  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];

  const avgPerDay = thisMonth.length
    ? monthTotal / Math.max(1, now.getDate())
    : 0;

  const cards = [
    {
      label: "Total Spending",
      value: formatCurrency(total),
      icon: Wallet,
      color: "bg-indigo-500",
    },
    {
      label: "This Month",
      value: formatCurrency(monthTotal),
      icon: Calendar,
      color: "bg-emerald-500",
    },
    {
      label: "Top Category",
      value: topCategory ? topCategory[0] : "—",
      sub: topCategory ? formatCurrency(topCategory[1]) : "",
      icon: Tag,
      color: "bg-orange-500",
    },
    {
      label: "Avg / Day",
      value: formatCurrency(avgPerDay),
      icon: TrendingUp,
      color: "bg-rose-500",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">{c.label}</p>
            <span className={`grid h-9 w-9 place-items-center rounded-lg ${c.color} text-white`}>
              <c.icon className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            {c.value}
          </p>
          {c.sub && <p className="text-sm text-slate-500">{c.sub}</p>}
        </div>
      ))}
    </div>
  );
}
