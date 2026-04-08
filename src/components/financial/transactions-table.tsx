"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Download, FileSpreadsheet, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FinancialTransaction } from "@/types/finance";
import { formatCurrency, formatDateBR } from "@/utils/formatters";

type SortField = "date" | "amount" | "category";
type SortDirection = "asc" | "desc";

interface TransactionsTableProps {
  transactions: FinancialTransaction[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  onExportCsv: () => void;
  onExportXlsx: () => void;
}

const PAGE_SIZE = 10;

function compareTransactions(
  a: FinancialTransaction,
  b: FinancialTransaction,
  field: SortField,
): number {
  if (field === "amount") {
    return a.amount - b.amount;
  }

  if (field === "category") {
    return a.category.localeCompare(b.category);
  }

  return a.date.localeCompare(b.date);
}

export function TransactionsTable({
  transactions,
  searchValue,
  onSearchChange,
  onExportCsv,
  onExportXlsx,
}: TransactionsTableProps) {
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);

  const sortedTransactions = useMemo(() => {
    const next = [...transactions];

    next.sort((a, b) => {
      const comparison = compareTransactions(a, b, sortField);
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return next;
  }, [transactions, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedTransactions.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const paginatedTransactions = sortedTransactions.slice(start, start + PAGE_SIZE);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortField(field);
    setSortDirection("asc");
  }

  function sortIcon(field: SortField) {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 size-3.5" />;
    }

    return sortDirection === "asc" ? (
      <ArrowUp className="ml-1 size-3.5" />
    ) : (
      <ArrowDown className="ml-1 size-3.5" />
    );
  }

  return (
    <Card className="border-primary/15 bg-card/90 shadow-sm backdrop-blur">
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Tabela detalhada de lancamentos</CardTitle>
            <CardDescription>
              Ordene por data, valor ou categoria e exporte os dados filtrados.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" className="gap-2" onClick={onExportCsv}>
              <Download className="size-4" />
              Exportar CSV
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={onExportXlsx}>
              <FileSpreadsheet className="size-4" />
              Exportar Excel
            </Button>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por descricao"
            className="pl-9"
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="overflow-x-auto rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    className="h-auto px-0 text-xs font-semibold"
                    onClick={() => toggleSort("date")}
                  >
                    Data
                    {sortIcon("date")}
                  </Button>
                </TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    className="h-auto px-0 text-xs font-semibold"
                    onClick={() => toggleSort("category")}
                  >
                    Categoria
                    {sortIcon("category")}
                  </Button>
                </TableHead>
                <TableHead>Descricao</TableHead>
                <TableHead>Conta</TableHead>
                <TableHead>Pagamento</TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    className="h-auto px-0 text-xs font-semibold"
                    onClick={() => toggleSort("amount")}
                  >
                    Valor
                    {sortIcon("amount")}
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                    Nenhum lancamento encontrado para os filtros selecionados.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTransactions.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{formatDateBR(item.date)}</TableCell>
                    <TableCell>
                      <span
                        className={
                          item.type === "Receita"
                            ? "font-medium text-emerald-600"
                            : "font-medium text-red-600"
                        }
                      >
                        {item.type}
                      </span>
                    </TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>{item.description}</TableCell>
                    <TableCell>{item.account}</TableCell>
                    <TableCell>{item.paymentMethod}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(item.amount)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <p>
            Exibindo {paginatedTransactions.length === 0 ? 0 : start + 1} a{" "}
            {Math.min(start + PAGE_SIZE, sortedTransactions.length)} de {sortedTransactions.length}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={currentPage <= 1}
            >
              Anterior
            </Button>
            <span>
              Pagina {currentPage} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={currentPage >= totalPages}
            >
              Proxima
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
