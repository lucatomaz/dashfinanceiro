"use client";

import { Database, TrendingUp } from "lucide-react";
import dynamic from "next/dynamic";

import { FiltersPanel } from "@/components/financial/filters-panel";
import { InsightsPanel } from "@/components/financial/insights-panel";
import { MetricsCards } from "@/components/financial/metrics-cards";
import { TransactionsTable } from "@/components/financial/transactions-table";
import { UploadPanel } from "@/components/financial/upload-panel";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useFinanceDashboard } from "@/hooks/use-finance-dashboard";
import { DashboardFilters } from "@/types/finance";

const ChartsSection = dynamic(
  () =>
    import("@/components/financial/charts-section").then(
      (module) => module.ChartsSection,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-primary/15 bg-card/80 p-6 text-sm text-muted-foreground">
        Carregando graficos interativos...
      </div>
    ),
  },
);

export function FinancialDashboard() {
  const {
    allFilterValue,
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
  } = useFinanceDashboard();

  function handleFilterChange(key: keyof DashboardFilters, value: string) {
    updateFilter(key, value as DashboardFilters[keyof DashboardFilters]);
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_0%,rgba(37,99,235,0.16),transparent_42%),radial-gradient(circle_at_100%_0%,rgba(14,165,233,0.16),transparent_36%)]" />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-2xl border border-primary/15 bg-card/85 px-5 py-5 shadow-lg backdrop-blur sm:px-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1 text-xs">
                <Database className="size-3.5" />
                Sistema Financeiro Inteligente
              </Badge>
              <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                Dashboard financeiro com upload de planilhas
              </h1>
              <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">
                Carregue arquivos CSV/XLSX e acompanhe indicadores, comparativos por periodo,
                distribuicoes por categoria e insights automaticos.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 lg:items-end">
              <ThemeToggle />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="size-4" />
                {filteredTransactions.length} de {transactions.length} lancamentos visiveis
              </div>
              <p className="text-xs text-muted-foreground">
                {sourceInfo
                  ? `Fonte atual: ${sourceInfo.fileName}`
                  : "Fonte atual: base mock interna"}
              </p>
            </div>
          </div>
        </header>

        <UploadPanel
          sourceInfo={sourceInfo}
          onLoaded={handleUploadedData}
          onUseMockData={useMockData}
        />

        <MetricsCards metrics={metrics} />

        <FiltersPanel
          allOptionValue={allFilterValue}
          filters={filters}
          options={filterOptions}
          onFilterChange={handleFilterChange}
          onClearFilters={clearFilters}
        />

        <ChartsSection
          monthly={monthlyAggregations}
          expenseDistribution={expenseDistribution}
          incomeDistribution={incomeDistribution}
        />

        <InsightsPanel insights={insights} />

        <Separator className="my-1" />

        <TransactionsTable
          transactions={filteredTransactions}
          searchValue={filters.descriptionQuery}
          onSearchChange={(value) => updateFilter("descriptionQuery", value)}
          onExportCsv={exportCsv}
          onExportXlsx={exportXlsx}
        />
      </main>
    </div>
  );
}
