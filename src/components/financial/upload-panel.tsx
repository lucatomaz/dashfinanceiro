"use client";

import { FileSpreadsheet, UploadCloud } from "lucide-react";
import { ChangeEvent, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { parseFinancialSpreadsheet } from "@/services/spreadsheet-parser";
import { ParsedSpreadsheetResult, UploadedSourceInfo } from "@/types/finance";

type FeedbackKind = "success" | "error";

interface FeedbackMessage {
  kind: FeedbackKind;
  text: string;
}

interface UploadPanelProps {
  sourceInfo: UploadedSourceInfo | null;
  onLoaded: (fileName: string, parsed: ParsedSpreadsheetResult) => void;
  onUseMockData: () => void;
}

const expectedColumns = [
  "Data",
  "Tipo",
  "Categoria",
  "Descricao",
  "Valor",
  "Conta",
  "Forma de pagamento",
];

export function UploadPanel({ sourceInfo, onLoaded, onUseMockData }: UploadPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  const sourceText = useMemo(() => {
    if (!sourceInfo) {
      return "Dados de exemplo carregados localmente.";
    }

    const uploadedAt = new Date(sourceInfo.uploadedAt).toLocaleString("pt-BR");
    return `Arquivo atual: ${sourceInfo.fileName} • ${uploadedAt}`;
  }, [sourceInfo]);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setIsLoading(true);
    setFeedback(null);
    setWarnings([]);

    try {
      const parsed = await parseFinancialSpreadsheet(file);

      if (!parsed.transactions.length) {
        setFeedback({
          kind: "error",
          text: "Nao foi possivel importar a planilha. Verifique colunas e formato.",
        });
        setWarnings(parsed.warnings.slice(0, 4));
        return;
      }

      onLoaded(file.name, parsed);
      setWarnings(parsed.warnings.slice(0, 4));
      setFeedback({
        kind: "success",
        text: `Importacao concluida com ${parsed.transactions.length} lancamentos.`,
      });
    } catch {
      setFeedback({
        kind: "error",
        text: "Erro inesperado ao ler o arquivo. Tente novamente.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="border-primary/15 bg-card/90 shadow-lg backdrop-blur">
      <CardHeader className="space-y-3">
        <CardTitle className="flex items-center gap-2 text-xl font-semibold">
          <UploadCloud className="size-5 text-primary" />
          Upload de planilha
        </CardTitle>
        <CardDescription>
          Envie arquivos CSV ou Excel para atualizar o dashboard automaticamente.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4 md:grid-cols-[1fr_auto] md:items-center">
          <Input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            disabled={isLoading}
            className="bg-background"
          />
          <Button
            variant="secondary"
            onClick={onUseMockData}
            disabled={isLoading}
            className="w-full md:w-auto"
          >
            Usar dados mock
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">{sourceText}</p>

        <div className="flex flex-wrap gap-2">
          {expectedColumns.map((column) => (
            <Badge key={column} variant="secondary" className="font-normal">
              {column}
            </Badge>
          ))}
        </div>

        {feedback ? (
          <div
            className={
              feedback.kind === "success"
                ? "rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"
                : "rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
            }
          >
            {feedback.text}
          </div>
        ) : null}

        {warnings.length > 0 ? (
          <div className="space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
            <p className="font-medium">Avisos de importacao:</p>
            {warnings.map((warning) => (
              <p key={warning}>• {warning}</p>
            ))}
          </div>
        ) : null}

        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileSpreadsheet className="size-3.5" />
          O sistema tenta mapear colunas automaticamente mesmo com pequenas variacoes de nome.
        </p>
      </CardContent>
    </Card>
  );
}
