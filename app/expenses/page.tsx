import { prisma } from "@/lib/db";
import { ExpensesView } from "@/components/ExpensesView";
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

export default async function ExpensesPage() {
  const expenses = await getExpenses();

  return <ExpensesView expenses={expenses} />;
}
