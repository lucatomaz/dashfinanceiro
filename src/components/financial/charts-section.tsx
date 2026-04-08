import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryDistributionItem, MonthlyAggregation } from "@/types/finance";
import { formatCurrency } from "@/utils/formatters";

interface ChartsSectionProps {
  monthly: MonthlyAggregation[];
  expenseDistribution: CategoryDistributionItem[];
  incomeDistribution: CategoryDistributionItem[];
}

const piePalette = ["#1d4ed8", "#0ea5e9", "#0f766e", "#f59e0b", "#ef4444", "#7c3aed"];

function axisCurrencyTick(value: number | string): string {
  const numeric = Number(value);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  const absolute = Math.abs(safeValue);

  if (absolute >= 1_000_000) {
    return `R$ ${(safeValue / 1_000_000).toFixed(1)}M`;
  }

  if (absolute >= 1_000) {
    return `R$ ${(safeValue / 1_000).toFixed(0)}k`;
  }

  return `R$ ${safeValue.toFixed(0)}`;
}

function tooltipCurrency(value: unknown): string {
  const numeric = Number(value);
  return formatCurrency(Number.isFinite(numeric) ? numeric : 0);
}

function EmptyState({ title }: { title: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
      {title}
    </div>
  );
}

export function ChartsSection({
  monthly,
  expenseDistribution,
  incomeDistribution,
}: ChartsSectionProps) {
  return (
    <section className="grid gap-4 xl:grid-cols-2">
      <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
        <CardHeader>
          <CardTitle>Receitas e despesas por mes</CardTitle>
          <CardDescription>Comparativo mensal em barras.</CardDescription>
        </CardHeader>
        <CardContent>
          {monthly.length === 0 ? (
            <EmptyState title="Sem dados para exibir neste grafico." />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer>
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="monthLabel" />
                  <YAxis tickFormatter={axisCurrencyTick} width={74} />
                  <Tooltip formatter={(value) => tooltipCurrency(value)} />
                  <Legend />
                  <Bar name="Receitas" dataKey="income" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  <Bar name="Despesas" dataKey="expense" fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
        <CardHeader>
          <CardTitle>Evolucao do saldo</CardTitle>
          <CardDescription>Linha de saldo acumulado ao longo do tempo.</CardDescription>
        </CardHeader>
        <CardContent>
          {monthly.length === 0 ? (
            <EmptyState title="Sem dados para exibir neste grafico." />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer>
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="monthLabel" />
                  <YAxis tickFormatter={axisCurrencyTick} width={74} />
                  <Tooltip formatter={(value) => tooltipCurrency(value)} />
                  <Line
                    name="Saldo acumulado"
                    type="monotone"
                    dataKey="cumulativeBalance"
                    stroke="#1d4ed8"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
        <CardHeader>
          <CardTitle>Despesas por categoria</CardTitle>
          <CardDescription>Distribuicao percentual dos gastos.</CardDescription>
        </CardHeader>
        <CardContent>
          {expenseDistribution.length === 0 ? (
            <EmptyState title="Sem despesas para distribuir." />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={expenseDistribution}
                    dataKey="value"
                    nameKey="category"
                    innerRadius={66}
                    outerRadius={98}
                    paddingAngle={2}
                  >
                    {expenseDistribution.map((entry, index) => (
                      <Cell key={`expense-${entry.category}`} fill={piePalette[index % piePalette.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => tooltipCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
        <CardHeader>
          <CardTitle>Receitas por categoria</CardTitle>
          <CardDescription>Distribuicao percentual das entradas.</CardDescription>
        </CardHeader>
        <CardContent>
          {incomeDistribution.length === 0 ? (
            <EmptyState title="Sem receitas para distribuir." />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={incomeDistribution}
                    dataKey="value"
                    nameKey="category"
                    innerRadius={66}
                    outerRadius={98}
                    paddingAngle={2}
                  >
                    {incomeDistribution.map((entry, index) => (
                      <Cell key={`income-${entry.category}`} fill={piePalette[index % piePalette.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => tooltipCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur xl:col-span-2">
        <CardHeader>
          <CardTitle>Receitas vs despesas por periodo</CardTitle>
          <CardDescription>
            Grafico comparativo com saldo mensal para leitura executiva.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {monthly.length === 0 ? (
            <EmptyState title="Sem dados para comparacao." />
          ) : (
            <div className="h-[320px] w-full">
              <ResponsiveContainer>
                <ComposedChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="monthLabel" />
                  <YAxis tickFormatter={axisCurrencyTick} width={74} />
                  <Tooltip formatter={(value) => tooltipCurrency(value)} />
                  <Legend />
                  <Bar name="Receitas" dataKey="income" fill="#1d4ed8" />
                  <Bar name="Despesas" dataKey="expense" fill="#0ea5e9" />
                  <Line
                    name="Saldo mensal"
                    type="monotone"
                    dataKey="balance"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
