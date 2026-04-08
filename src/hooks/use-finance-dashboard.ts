"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  DashboardFilters,
  FinancialTransaction,
  ParsedSpreadsheetResult,
  UploadedSourceInfo,
} from "@/types/finance";
import {
  ALL_FILTER_VALUE,
  applyFilters,
  buildFilterOptions,
  calculateCategoryDistribution,
  calculateDashboardMetrics,
  calculateInsights,
  calculateMonthlyAggregations,
  DEFAULT_FILTERS,
} from "@/utils/finance-calculations";
import { mockTransactions } from "@/utils/mock-data";
import {
  exportTransactionsToCsv,
  exportTransactionsToXlsx,
} from "@/services/export.service";

interface PersistedDashboardData {
  transactions: FinancialTransaction[];
  sourceInfo: UploadedSourceInfo | null;
}

const STORAGE_KEY = "finance-dashboard:last-upload-v1";

function isValidTransaction(value: unknown): value is FinancialTransaction {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as FinancialTransaction;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.date === "string" &&
    (candidate.type === "Receita" || candidate.type === "Despesa") &&
    typeof candidate.category === "string" &&
    typeof candidate.description === "string" &&
    typeof candidate.amount === "number" &&
    Number.isFinite(candidate.amount) &&
    typeof candidate.account === "string" &&
    typeof candidate.paymentMethod === "string"
  );
}

function cloneDefaultFilters(): DashboardFilters {
  return { ...DEFAULT_FILTERS };
}

export function useFinanceDashboard() {
  const [transactions, setTransactions] =
    useState<FinancialTransaction[]>(mockTransactions);
  const [sourceInfo, setSourceInfo] = useState<UploadedSourceInfo | null>(null);
  const [filters, setFilters] = useState<DashboardFilters>(cloneDefaultFilters);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw) as Partial<PersistedDashboardData>;
      if (!Array.isArray(parsed.transactions)) {
        return;
      }

      const validTransactions = parsed.transactions.filter(isValidTransaction);
      if (validTransactions.length > 0) {
        setTransactions(validTransactions);
      }

      if (
        parsed.sourceInfo &&
        typeof parsed.sourceInfo.fileName === "string" &&
        typeof parsed.sourceInfo.uploadedAt === "string"
      ) {
        setSourceInfo(parsed.sourceInfo);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const payload: PersistedDashboardData = {
      transactions,
      sourceInfo,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [transactions, sourceInfo, hydrated]);

  const filterOptions = useMemo(
    () => buildFilterOptions(transactions),
    [transactions],
  );

  const filteredTransactions = useMemo(
    () => applyFilters(transactions, filters),
    [transactions, filters],
  );

  const monthlyAggregations = useMemo(
    () => calculateMonthlyAggregations(filteredTransactions),
    [filteredTransactions],
  );

  const metrics = useMemo(
    () => calculateDashboardMetrics(filteredTransactions),
    [filteredTransactions],
  );

  const expenseDistribution = useMemo(
    () => calculateCategoryDistribution(filteredTransactions, "Despesa"),
    [filteredTransactions],
  );

  const incomeDistribution = useMemo(
    () => calculateCategoryDistribution(filteredTransactions, "Receita"),
    [filteredTransactions],
  );

  const insights = useMemo(
    () => calculateInsights(monthlyAggregations, filteredTransactions),
    [monthlyAggregations, filteredTransactions],
  );

  const updateFilter = useCallback(
    <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => {
      setFilters((current) => ({
        ...current,
        [key]: value,
      }));
    },
    [],
  );

  const clearFilters = useCallback(() => {
    setFilters(cloneDefaultFilters());
  }, []);

  const handleUploadedData = useCallback(
    (fileName: string, parsed: ParsedSpreadsheetResult) => {
      if (!parsed.transactions.length) {
        return;
      }

      setTransactions(parsed.transactions);
      setSourceInfo({
        fileName,
        uploadedAt: new Date().toISOString(),
      });
      setFilters(cloneDefaultFilters());
    },
    [],
  );

  const useMockData = useCallback(() => {
    setTransactions(mockTransactions);
    setSourceInfo(null);
    setFilters(cloneDefaultFilters());
  }, []);

  const exportCsv = useCallback(() => {
    const stamp = new Date().toISOString().slice(0, 10);
    exportTransactionsToCsv(
      filteredTransactions,
      `lancamentos-filtrados-${stamp}.csv`,
    );
  }, [filteredTransactions]);

  const exportXlsx = useCallback(() => {
    const stamp = new Date().toISOString().slice(0, 10);
    exportTransactionsToXlsx(
      filteredTransactions,
      `lancamentos-filtrados-${stamp}.xlsx`,
    );
  }, [filteredTransactions]);

  return {
    allFilterValue: ALL_FILTER_VALUE,
    transactions,
    filteredTransactions,
    monthlyAggregations,
    metrics,
    expenseDistribution,
    incomeDistribution,
    insights,
    filters,
    filterOptions,
    sourceInfo,
    handleUploadedData,
    useMockData,
    updateFilter,
    clearFilters,
    exportCsv,
    exportXlsx,
  };
}
