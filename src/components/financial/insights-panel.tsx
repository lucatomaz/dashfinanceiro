import { Lightbulb, TrendingUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardInsights } from "@/types/finance";

interface InsightsPanelProps {
  insights: DashboardInsights;
}

export function InsightsPanel({ insights }: InsightsPanelProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
        <CardHeader className="flex flex-row items-center gap-2 pb-2">
          <TrendingUp className="size-4 text-primary" />
          <CardTitle className="text-base">Comparacao mensal</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {insights.expenseChangeMessage}
        </CardContent>
      </Card>

      <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
        <CardHeader className="flex flex-row items-center gap-2 pb-2">
          <Lightbulb className="size-4 text-primary" />
          <CardTitle className="text-base">Insight de categoria</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {insights.topExpenseCategoryMessage}
        </CardContent>
      </Card>
    </section>
  );
}
