import { format, isValid, parse } from "date-fns";
import Papa from "papaparse";
import * as XLSX from "xlsx";

import {
  FinancialTransaction,
  ParsedSpreadsheetResult,
  TransactionType,
} from "@/types/finance";

type SpreadsheetRow = Record<string, unknown>;
type CanonicalField =
  | "date"
  | "type"
  | "category"
  | "description"
  | "amount"
  | "account"
  | "paymentMethod";

const HEADER_ALIASES: Record<CanonicalField, string[]> = {
  date: ["data", "date", "dt", "lancamento", "competencia", "vencimento"],
  type: ["tipo", "type", "natureza", "movimento", "entrada", "saida", "status"],
  category: ["categoria", "category", "classificacao", "grupo", "segmento"],
  description: ["descricao", "description", "historico", "detalhe", "narrativa"],
  amount: ["valor", "value", "amount", "total", "vlr", "preco"],
  account: ["conta", "account", "carteira", "banco", "origem"],
  paymentMethod: ["forma", "pagamento", "payment", "metodo", "method"],
};

function normalizeHeader(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function resolveHeaderMapping(
  headers: string[],
): Partial<Record<CanonicalField, string>> {
  const normalizedHeaders = headers.map((header) => ({
    header,
    normalized: normalizeHeader(header),
  }));

  const mapping: Partial<Record<CanonicalField, string>> = {};

  (Object.keys(HEADER_ALIASES) as CanonicalField[]).forEach((field) => {
    const aliases = HEADER_ALIASES[field].map(normalizeHeader);

    const exactMatch = normalizedHeaders.find((candidate) =>
      aliases.includes(candidate.normalized),
    );

    if (exactMatch) {
      mapping[field] = exactMatch.header;
      return;
    }

    const partialMatch = normalizedHeaders.find((candidate) =>
      aliases.some(
        (alias) =>
          candidate.normalized.includes(alias) || alias.includes(candidate.normalized),
      ),
    );

    if (partialMatch) {
      mapping[field] = partialMatch.header;
    }
  });

  return mapping;
}

function asTrimmedString(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number") {
    return String(value);
  }

  return "";
}

function parseDateValue(value: unknown): string | null {
  if (value instanceof Date && isValid(value)) {
    return format(value, "yyyy-MM-dd");
  }

  if (typeof value === "number" && Number.isFinite(value) && value > 1000) {
    const excelDate = new Date(Math.round((value - 25569) * 86400 * 1000));

    if (isValid(excelDate)) {
      return excelDate.toISOString().slice(0, 10);
    }
  }

  const raw = asTrimmedString(value);
  if (!raw) {
    return null;
  }

  const possiblePatterns = [
    "dd/MM/yyyy",
    "d/M/yyyy",
    "yyyy-MM-dd",
    "dd-MM-yyyy",
    "d-M-yyyy",
    "MM/dd/yyyy",
    "M/d/yyyy",
  ];

  for (const pattern of possiblePatterns) {
    const parsedDate = parse(raw, pattern, new Date());

    if (isValid(parsedDate)) {
      return format(parsedDate, "yyyy-MM-dd");
    }
  }

  const fallback = new Date(raw);
  if (isValid(fallback)) {
    return fallback.toISOString().slice(0, 10);
  }

  return null;
}

function parseAmountValue(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  const raw = asTrimmedString(value);
  if (!raw) {
    return Number.NaN;
  }

  const isNegativeByParenthesis = raw.startsWith("(") && raw.endsWith(")");
  const cleaned = raw
    .replace(/[R$\s]/g, "")
    .replace(/[()]/g, "")
    .replace(/[^\d,.-]/g, "");

  if (!cleaned) {
    return Number.NaN;
  }

  const commaPos = cleaned.lastIndexOf(",");
  const dotPos = cleaned.lastIndexOf(".");

  let normalized = cleaned;

  if (commaPos !== -1 && dotPos !== -1) {
    if (commaPos > dotPos) {
      normalized = cleaned.replace(/\./g, "").replace(/,/g, ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (commaPos !== -1) {
    normalized = cleaned.replace(/\./g, "").replace(/,/g, ".");
  } else {
    normalized = cleaned.replace(/,/g, "");
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return Number.NaN;
  }

  return isNegativeByParenthesis ? -Math.abs(parsed) : parsed;
}

function parseTypeValue(value: unknown, amount: number): TransactionType {
  const normalized = normalizeHeader(asTrimmedString(value));

  const incomeKeywords = ["receita", "entrada", "income", "credito", "credito"];
  const expenseKeywords = ["despesa", "saida", "expense", "debito", "debito", "gasto"];

  if (incomeKeywords.some((keyword) => normalized.includes(keyword))) {
    return "Receita";
  }

  if (expenseKeywords.some((keyword) => normalized.includes(keyword))) {
    return "Despesa";
  }

  return amount < 0 ? "Despesa" : "Receita";
}

function mapRowsToTransactions(
  rows: SpreadsheetRow[],
): ParsedSpreadsheetResult {
  if (!rows.length) {
    return {
      transactions: [],
      warnings: ["A planilha nao possui linhas de dados para importar."],
    };
  }

  const headers = Object.keys(rows[0]);
  const mapping = resolveHeaderMapping(headers);

  if (!mapping.date || !mapping.amount) {
    return {
      transactions: [],
      warnings: [
        "Nao foi possivel localizar as colunas obrigatorias de Data e Valor.",
      ],
    };
  }

  const warnings: string[] = [];
  const transactions: FinancialTransaction[] = [];

  rows.forEach((row, index) => {
    const rawDate = row[mapping.date as string];
    const rawAmount = row[mapping.amount as string];

    const date = parseDateValue(rawDate);
    const amount = parseAmountValue(rawAmount);

    if (!date || Number.isNaN(amount)) {
      warnings.push(
        `Linha ${index + 2} ignorada por data/valor invalido.`,
      );
      return;
    }

    const type = parseTypeValue(mapping.type ? row[mapping.type] : undefined, amount);

    const category = mapping.category
      ? asTrimmedString(row[mapping.category])
      : "Sem categoria";
    const description = mapping.description
      ? asTrimmedString(row[mapping.description])
      : "Sem descricao";
    const account = mapping.account
      ? asTrimmedString(row[mapping.account])
      : "Conta principal";
    const paymentMethod = mapping.paymentMethod
      ? asTrimmedString(row[mapping.paymentMethod])
      : "Nao informado";

    transactions.push({
      id: `row-${index + 1}-${Math.random().toString(36).slice(2, 8)}`,
      date,
      type,
      category: category || "Sem categoria",
      description: description || "Sem descricao",
      amount: Math.abs(amount),
      account: account || "Conta principal",
      paymentMethod: paymentMethod || "Nao informado",
      raw: row,
    });
  });

  const sortedTransactions = [...transactions].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  return {
    transactions: sortedTransactions,
    warnings,
  };
}

async function parseCsv(file: File): Promise<ParsedSpreadsheetResult> {
  const text = await file.text();

  const parsed = Papa.parse<SpreadsheetRow>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  const csvWarnings = parsed.errors.map((error) =>
    `CSV: ${error.message} (linha ${error.row ?? "?"})`,
  );

  const mapped = mapRowsToTransactions(parsed.data);

  return {
    transactions: mapped.transactions,
    warnings: [...csvWarnings, ...mapped.warnings],
  };
}

async function parseXlsx(file: File): Promise<ParsedSpreadsheetResult> {
  const content = await file.arrayBuffer();
  const workbook = XLSX.read(content, { type: "array", cellDates: true });

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return {
      transactions: [],
      warnings: ["Nenhuma aba valida foi encontrada no arquivo Excel."],
    };
  }

  const firstSheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<SpreadsheetRow>(firstSheet, {
    defval: "",
  });

  return mapRowsToTransactions(rows);
}

export async function parseFinancialSpreadsheet(
  file: File,
): Promise<ParsedSpreadsheetResult> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith(".csv")) {
    return parseCsv(file);
  }

  if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
    return parseXlsx(file);
  }

  return {
    transactions: [],
    warnings: ["Formato invalido. Use arquivos .csv, .xlsx ou .xls."],
  };
}
