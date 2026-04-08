import {
  CategoryDistributionItem,
  DashboardFilters,
  DashboardInsights,
  DashboardMetrics,
  FilterOptions,
  FinancialTransaction,
  MonthlyAggregation,
  TransactionType,
} from "@/types/finance";
import { monthKeyFromDate, monthLabelFromKey, pctChange } from "@/utils/formatters";

export const ALL_FILTER_VALUE = "Todos";

export const DEFAULT_FILTERS: DashboardFilters = {
  startDate: "",
  endDate: "",
  month: ALL_FILTER_VALUE,
  year: ALL_FILTER_VALUE,
  category: ALL_FILTER_VALUE,
  type: ALL_FILTER_VALUE,
  account: ALL_FILTER_VALUE,
  paymentMethod: ALL_FILTER_VALUE,
  descriptionQuery: "",
};

function sortUniqueValues(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export function buildFilterOptions(transactions: FinancialTransaction[]): FilterOptions {
  const years = sortUniqueValues(transactions.map((item) => item.date.slice(0, 4)));
  const categories = sortUniqueValues(transactions.map((item) => item.category));
  const accounts = sortUniqueValues(transactions.map((item) => item.account));
  const paymentMethods = sortUniqueValues(transactions.map((item) => item.paymentMethod));

  return {
    years,
    categories,
    accounts,
    paymentMethods,
  };
}

export function applyFilters(
  transactions: FinancialTransaction[],
  filters: DashboardFilters,
): FinancialTransaction[] {
  const query = filters.descriptionQuery.trim().toLowerCase();

  return transactions.filter((item) => {
    const month = String(new Date(item.date).getMonth() + 1);
    const year = item.date.slice(0, 4);

    const passesStartDate = !filters.startDate || item.date >= filters.startDate;
    const passesEndDate = !filters.endDate || item.date <= filters.endDate;
    const passesMonth = filters.month === ALL_FILTER_VALUE || filters.month === month;
    const passesYear = filters.year === ALL_FILTER_VALUE || filters.year === year;
    const passesCategory =
      filters.category === ALL_FILTER_VALUE || item.category === filters.category;
    const passesType = filters.type === ALL_FILTER_VALUE || item.type === filters.type;
    const passesAccount = filters.account === ALL_FILTER_VALUE || item.account === filters.account;
    const passesPaymentMethod =
      filters.paymentMethod === ALL_FILTER_VALUE ||
      item.paymentMethod === filters.paymentMethod;
    const passesQuery = !query || item.description.toLowerCase().includes(query);

    return (
      passesStartDate &&
      passesEndDate &&
      passesMonth &&
      passesYear &&
      passesCategory &&
      passesType &&
      passesAccount &&
      passesPaymentMethod &&
      passesQuery
    );
  });
}

export function calculateMonthlyAggregations(
  transactions: FinancialTransaction[],
): MonthlyAggregation[] {
  const grouped = new Map<string, { income: number; expense: number }>();

  transactions.forEach((item) => {
    const monthKey = monthKeyFromDate(item.date);
    const current = grouped.get(monthKey) ?? { income: 0, expense: 0 };

    if (item.type === "Receita") {
      current.income += item.amount;
    } else {
      current.expense += item.amount;
    }

    grouped.set(monthKey, current);
  });

  const sortedKeys = [...grouped.keys()].sort((a, b) => a.localeCompare(b));

  let runningBalance = 0;
  return sortedKeys.map((monthKey) => {
    const values = grouped.get(monthKey) ?? { income: 0, expense: 0 };
    const balance = values.income - values.expense;
    runningBalance += balance;

    return {
      monthKey,
      monthLabel: monthLabelFromKey(monthKey),
      income: values.income,
      expense: values.expense,
      balance,
      cumulativeBalance: runningBalance,
    };
  });
}

export function calculateDashboardMetrics(
  transactions: FinancialTransaction[],
): DashboardMetrics {
  const monthly = calculateMonthlyAggregations(transactions);

  const totalIncome = transactions
    .filter((item) => item.type === "Receita")
    .reduce((acc, item) => acc + item.amount, 0);
  const totalExpense = transactions
    .filter((item) => item.type === "Despesa")
    .reduce((acc, item) => acc + item.amount, 0);

  const monthCount = monthly.length || 1;

  return {
    totalIncome,
    totalExpense,
    netResult: totalIncome - totalExpense,
    cumulativeBalance: monthly.at(-1)?.cumulativeBalance ?? 0,
    transactionCount: transactions.length,
    avgMonthlyIncome: totalIncome / monthCount,
    avgMonthlyExpense: totalExpense / monthCount,
  };
}

export function calculateCategoryDistribution(
  transactions: FinancialTransaction[],
  type: TransactionType,
): CategoryDistributionItem[] {
  const filtered = transactions.filter((item) => item.type === type);
  const total = filtered.reduce((acc, item) => acc + item.amount, 0);

  if (!filtered.length || total === 0) {
    return [];
  }

  const grouped = new Map<string, number>();

  filtered.forEach((item) => {
    const value = grouped.get(item.category) ?? 0;
    grouped.set(item.category, value + item.amount);
  });

  return [...grouped.entries()]
    .map(([category, value]) => ({
      category,
      value,
      percentage: (value / total) * 100,
    }))
    .sort((a, b) => b.value - a.value);
}

export function calculateInsights(
  monthly: MonthlyAggregation[],
  transactions: FinancialTransaction[],
): DashboardInsights {
  let expenseChangeMessage = "Ainda nao ha meses suficientes para comparar despesas.";

  if (monthly.length >= 2) {
    const last = monthly[monthly.length - 1];
    const previous = monthly[monthly.length - 2];
    const change = pctChange(last.expense, previous.expense);
    const direction = change >= 0 ? "aumentaram" : "caíram";

    expenseChangeMessage = `As despesas ${direction} ${Math.abs(change).toFixed(1)}% em relacao ao mes anterior.`;
  }

  const expenseDistribution = calculateCategoryDistribution(transactions, "Despesa");
  let topExpenseCategoryMessage = "Ainda nao ha despesas suficientes para gerar insights de categoria.";

  if (expenseDistribution.length > 0) {
    const top = expenseDistribution[0];
    topExpenseCategoryMessage = `A categoria ${top.category} representa ${top.percentage.toFixed(1)}% dos gastos.`;
  }

  return {
    expenseChangeMessage,
    topExpenseCategoryMessage,
  };
}
