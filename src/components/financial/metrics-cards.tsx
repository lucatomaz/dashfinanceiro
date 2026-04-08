import { ArrowDownCircle, ArrowUpCircle, BarChart3, Coins, Landmark, Scale, Wallet } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardMetrics } from "@/types/finance";
import { formatCurrency } from "@/utils/formatters";

interface MetricsCardsProps {
  metrics: DashboardMetrics;
}

export function MetricsCards({ metrics }: MetricsCardsProps) {
  const cards = [
    {
      label: "Receita total",
      value: formatCurrency(metrics.totalIncome),
      icon: ArrowUpCircle,
      tone: "text-emerald-600",
    },
    {
      label: "Despesa total",
      value: formatCurrency(metrics.totalExpense),
      icon: ArrowDownCircle,
      tone: "text-red-600",
    },
    {
      label: "Lucro / Prejuizo",
      value: formatCurrency(metrics.netResult),
      icon: Scale,
      tone: metrics.netResult >= 0 ? "text-emerald-600" : "text-red-600",
    },
    {
      label: "Saldo acumulado",
      value: formatCurrency(metrics.cumulativeBalance),
      icon: Wallet,
      tone: "text-primary",
    },
    {
      label: "Lancamentos",
      value: String(metrics.transactionCount),
      icon: BarChart3,
      tone: "text-primary",
    },
    {
      label: "Media mensal receitas",
      value: formatCurrency(metrics.avgMonthlyIncome),
      icon: Coins,
      tone: "text-emerald-600",
    },
    {
      label: "Media mensal despesas",
      value: formatCurrency(metrics.avgMonthlyExpense),
      icon: Landmark,
      tone: "text-red-600",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.label}
            className="border-primary/10 bg-card/90 shadow-sm backdrop-blur"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
              <Icon className={`size-4 ${item.tone}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold tracking-tight">{item.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
