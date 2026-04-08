export type TransactionType = "Receita" | "Despesa";

export type DashboardTypeFilter = "Todos" | TransactionType;

export interface FinancialTransaction {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  description: string;
  amount: number;
  account: string;
  paymentMethod: string;
  raw?: Record<string, unknown>;
}

export interface DashboardFilters {
  startDate: string;
  endDate: string;
  month: string;
  year: string;
  category: string;
  type: DashboardTypeFilter;
  account: string;
  paymentMethod: string;
  descriptionQuery: string;
}

export interface DashboardMetrics {
  totalIncome: number;
  totalExpense: number;
  netResult: number;
  cumulativeBalance: number;
  transactionCount: number;
  avgMonthlyIncome: number;
  avgMonthlyExpense: number;
}

export interface MonthlyAggregation {
  monthKey: string;
  monthLabel: string;
  income: number;
  expense: number;
  balance: number;
  cumulativeBalance: number;
}

export interface CategoryDistributionItem {
  category: string;
  value: number;
  percentage: number;
}

export interface DashboardInsights {
  expenseChangeMessage: string;
  topExpenseCategoryMessage: string;
}

export interface ParsedSpreadsheetResult {
  transactions: FinancialTransaction[];
  warnings: string[];
}

export interface UploadedSourceInfo {
  fileName: string;
  uploadedAt: string;
}

export interface FilterOptions {
  years: string[];
  categories: string[];
  accounts: string[];
  paymentMethods: string[];
}
