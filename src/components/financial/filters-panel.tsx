import { FilterX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DashboardFilters, FilterOptions } from "@/types/finance";

interface FiltersPanelProps {
  allOptionValue: string;
  filters: DashboardFilters;
  options: FilterOptions;
  onFilterChange: (key: keyof DashboardFilters, value: string) => void;
  onClearFilters: () => void;
}

const monthOptions = [
  { value: "1", label: "Janeiro" },
  { value: "2", label: "Fevereiro" },
  { value: "3", label: "Marco" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Maio" },
  { value: "6", label: "Junho" },
  { value: "7", label: "Julho" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Setembro" },
  { value: "10", label: "Outubro" },
  { value: "11", label: "Novembro" },
  { value: "12", label: "Dezembro" },
];

export function FiltersPanel({
  allOptionValue,
  filters,
  options,
  onFilterChange,
  onClearFilters,
}: FiltersPanelProps) {
  return (
    <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
        <div>
          <CardTitle>Filtros do dashboard</CardTitle>
          <CardDescription>
            Refine os resultados por periodo, tipo, conta e categoria.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onClearFilters} className="gap-2">
          <FilterX className="size-4" />
          Limpar
        </Button>
      </CardHeader>

      <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="start-date">Data inicial</Label>
          <Input
            id="start-date"
            type="date"
            value={filters.startDate}
            onChange={(event) => onFilterChange("startDate", event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="end-date">Data final</Label>
          <Input
            id="end-date"
            type="date"
            value={filters.endDate}
            onChange={(event) => onFilterChange("endDate", event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Mes</Label>
          <Select
            value={filters.month}
            onValueChange={(value) => onFilterChange("month", value ?? allOptionValue)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOptionValue}>Todos</SelectItem>
              {monthOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Ano</Label>
          <Select
            value={filters.year}
            onValueChange={(value) => onFilterChange("year", value ?? allOptionValue)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOptionValue}>Todos</SelectItem>
              {options.years.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Categoria</Label>
          <Select
            value={filters.category}
            onValueChange={(value) => onFilterChange("category", value ?? allOptionValue)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOptionValue}>Todas</SelectItem>
              {options.categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Tipo</Label>
          <Select
            value={filters.type}
            onValueChange={(value) => onFilterChange("type", value ?? allOptionValue)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOptionValue}>Todos</SelectItem>
              <SelectItem value="Receita">Receita</SelectItem>
              <SelectItem value="Despesa">Despesa</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Conta</Label>
          <Select
            value={filters.account}
            onValueChange={(value) => onFilterChange("account", value ?? allOptionValue)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOptionValue}>Todas</SelectItem>
              {options.accounts.map((account) => (
                <SelectItem key={account} value={account}>
                  {account}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Forma de pagamento</Label>
          <Select
            value={filters.paymentMethod}
            onValueChange={(value) =>
              onFilterChange("paymentMethod", value ?? allOptionValue)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOptionValue}>Todas</SelectItem>
              {options.paymentMethods.map((method) => (
                <SelectItem key={method} value={method}>
                  {method}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
