import Papa from "papaparse";
import * as XLSX from "xlsx";

import { FinancialTransaction } from "@/types/finance";
import { formatDateBR } from "@/utils/formatters";

interface ExportRow {
  Data: string;
  Tipo: string;
  Categoria: string;
  Descricao: string;
  Valor: number;
  Conta: string;
  FormaPagamento: string;
}

function toExportRows(transactions: FinancialTransaction[]): ExportRow[] {
  return transactions.map((item) => ({
    Data: formatDateBR(item.date),
    Tipo: item.type,
    Categoria: item.category,
    Descricao: item.description,
    Valor: Number(item.amount.toFixed(2)),
    Conta: item.account,
    FormaPagamento: item.paymentMethod,
  }));
}

function downloadBlob(content: Blob, fileName: string): void {
  const url = URL.createObjectURL(content);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = "none";

  document.body.append(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 200);
}

export function exportTransactionsToCsv(
  transactions: FinancialTransaction[],
  fileName: string,
): void {
  const rows = toExportRows(transactions);
  const csv = Papa.unparse(rows);

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, fileName);
}

export function exportTransactionsToXlsx(
  transactions: FinancialTransaction[],
  fileName: string,
): void {
  const rows = toExportRows(transactions);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Lancamentos");

  const output = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([output], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  downloadBlob(blob, fileName);
}
