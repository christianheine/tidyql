import { format } from "sql-formatter";
import type { FormatterSettings } from "./store";

export interface FormatResult {
  ok: boolean;
  output: string;
  error?: string;
}

export function formatSql(input: string, settings: FormatterSettings): FormatResult {
  if (!input.trim()) {
    return { ok: true, output: "" };
  }
  try {
    const output = format(input, {
      language: settings.dialect,
      keywordCase: settings.keywordCase,
      dataTypeCase: settings.dataTypeCase,
      functionCase: settings.functionCase,
      identifierCase: settings.identifierCase,
      indentStyle: settings.indentStyle,
      tabWidth: settings.tabWidth,
      useTabs: settings.useTabs,
      expressionWidth: settings.expressionWidth,
      linesBetweenQueries: settings.linesBetweenQueries,
      denseOperators: settings.denseOperators,
      newlineBeforeSemicolon: settings.newlineBeforeSemicolon,
      logicalOperatorNewline: settings.logicalOperatorNewline,
    });
    return { ok: true, output };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
