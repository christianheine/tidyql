import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SqlLanguage } from "sql-formatter";

export type Dialect = SqlLanguage;
export type CaseOption = "preserve" | "upper" | "lower";
export type IndentStyle = "standard" | "tabularLeft" | "tabularRight";
export type LogicalOperatorNewline = "before" | "after";

export interface FormatterSettings {
  dialect: Dialect;
  keywordCase: CaseOption;
  dataTypeCase: CaseOption;
  functionCase: CaseOption;
  identifierCase: CaseOption;
  indentStyle: IndentStyle;
  tabWidth: number;
  useTabs: boolean;
  expressionWidth: number;
  linesBetweenQueries: number;
  denseOperators: boolean;
  newlineBeforeSemicolon: boolean;
  logicalOperatorNewline: LogicalOperatorNewline;
}

export const DEFAULT_SETTINGS: FormatterSettings = {
  dialect: "sql",
  keywordCase: "upper",
  dataTypeCase: "upper",
  functionCase: "upper",
  identifierCase: "upper",
  indentStyle: "tabularLeft",
  tabWidth: 2,
  useTabs: false,
  expressionWidth: 50,
  linesBetweenQueries: 1,
  denseOperators: false,
  newlineBeforeSemicolon: false,
  logicalOperatorNewline: "before",
};

interface SettingsState {
  settings: FormatterSettings;
  setSetting: <K extends keyof FormatterSettings>(
    key: K,
    value: FormatterSettings[K],
  ) => void;
  reset: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      setSetting: (key, value) =>
        set((state) => ({ settings: { ...state.settings, [key]: value } })),
      reset: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: "tidyql:settings",
      version: 1,
    },
  ),
);

export const DIALECTS: { value: Dialect; label: string }[] = [
  { value: "sql", label: "Standard SQL" },
  { value: "bigquery", label: "BigQuery" },
  { value: "db2", label: "DB2" },
  { value: "hive", label: "Hive" },
  { value: "mariadb", label: "MariaDB" },
  { value: "mysql", label: "MySQL" },
  { value: "n1ql", label: "N1QL" },
  { value: "plsql", label: "PL/SQL" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "redshift", label: "Redshift" },
  { value: "singlestoredb", label: "SingleStoreDB" },
  { value: "snowflake", label: "Snowflake" },
  { value: "spark", label: "Spark" },
  { value: "sqlite", label: "SQLite" },
  { value: "transactsql", label: "T-SQL" },
  { value: "trino", label: "Trino" },
];
