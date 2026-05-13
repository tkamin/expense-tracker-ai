import { prisma } from "@/lib/db";
import { SummaryCards } from "@/components/SummaryCards";
import { CategoryPieChart } from "@/components/CategoryPieChart";
import { MonthlyBarChart } from "@/components/MonthlyBarChart";
import { RecentExpenses } from "@/components/RecentExpenses";
import { AdvancedExportButton } from "@/components/AdvancedExportButton";
import { EmptyState } from "@/components/EmptyState";
import type { ExpenseView } from "@/lib/types";

async function getExpenses(): Promise<ExpenseView[]> {
  const expenses = await prisma.expense.findMany({
    orderBy: { date: "desc" },
  });
  return expenses.map((e) => ({
    ...e,
    category: e.category as any,
    date: e.date.toISOString(),
    createdAt: e.createdAt.toISOString(),
  }));
}

export default async function DashboardPage() {
  const expenses = await getExpenses();

  if (expenses.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-base text-slate-600">
            An overview of your spending.
          </p>
        </div>
        <AdvancedExportButton expenses={expenses} />
      </div>

      <SummaryCards expenses={expenses} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryPieChart expenses={expenses} />
        <MonthlyBarChart expenses={expenses} />
      </div>

      <RecentExpenses expenses={expenses} />
    </div>
  );
}
