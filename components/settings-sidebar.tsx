"use client";

import { RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  DIALECTS,
  useSettings,
  type CaseOption,
  type Dialect,
  type IndentStyle,
  type LogicalOperatorNewline,
} from "@/lib/store";
import { cn } from "@/lib/utils";

const CASE_OPTIONS: { value: CaseOption; label: string }[] = [
  { value: "preserve", label: "Preserve" },
  { value: "upper", label: "UPPER" },
  { value: "lower", label: "lower" },
];

const INDENT_STYLES: { value: IndentStyle; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "tabularLeft", label: "Tabular (left)" },
  { value: "tabularRight", label: "Tabular (right)" },
];

const LOGICAL_NEWLINE: { value: LogicalOperatorNewline; label: string }[] = [
  { value: "before", label: "Before operator" },
  { value: "after", label: "After operator" },
];

interface FieldProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-col">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
          {label}
        </span>
        {hint && (
          <span className="text-[11px] text-zinc-500 dark:text-zinc-500">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function ToggleField({
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <div className="flex flex-col">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
          {label}
        </span>
        {hint && (
          <span className="text-[11px] text-zinc-500 dark:text-zinc-500">
            {hint}
          </span>
        )}
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

const numberInputClass =
  "h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

interface SettingsSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsSidebar({ open, onClose }: SettingsSidebarProps) {
  const settings = useSettings((s) => s.settings);
  const setSetting = useSettings((s) => s.setSetting);
  const reset = useSettings((s) => s.reset);

  return (
    <aside
      aria-label="Formatting preferences"
      aria-hidden={!open}
      className={cn(
        "flex shrink-0 flex-col overflow-hidden border-l border-zinc-200 bg-zinc-50 transition-[width] duration-200 ease-out dark:border-zinc-800 dark:bg-zinc-900",
        open ? "w-full sm:w-[340px]" : "w-0",
      )}
    >
      {/* Inner wrapper with fixed width so contents don't reflow during the width transition */}
      <div className="flex h-full w-full flex-col sm:w-[340px]">
        <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div className="flex flex-col">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Formatting
            </h2>
            <span className="text-[11px] text-zinc-500">
              Saved locally in your browser
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-4">
            <Field label="Dialect">
              <Select
                value={settings.dialect}
                onValueChange={(v) => setSetting("dialect", v as Dialect)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIALECTS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Indent style">
              <Select
                value={settings.indentStyle}
                onValueChange={(v) => setSetting("indentStyle", v as IndentStyle)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INDENT_STYLES.map((d) => (
                    <SelectItem key={d.value} value={d.value}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Tab width" hint="Spaces per indent">
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={settings.tabWidth}
                  onChange={(e) =>
                    setSetting("tabWidth", Math.max(1, Number(e.target.value) || 1))
                  }
                  disabled={settings.useTabs}
                  className={numberInputClass}
                />
              </Field>
              <Field label="Line width" hint="Wrap above this">
                <input
                  type="number"
                  min={20}
                  max={200}
                  value={settings.expressionWidth}
                  onChange={(e) =>
                    setSetting(
                      "expressionWidth",
                      Math.max(20, Number(e.target.value) || 50),
                    )
                  }
                  className={numberInputClass}
                />
              </Field>
            </div>

            <div className="flex flex-col gap-3 rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                Casing
              </span>
              <Field label="Keywords">
                <Select
                  value={settings.keywordCase}
                  onValueChange={(v) => setSetting("keywordCase", v as CaseOption)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CASE_OPTIONS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Data types">
                <Select
                  value={settings.dataTypeCase}
                  onValueChange={(v) => setSetting("dataTypeCase", v as CaseOption)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CASE_OPTIONS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Functions">
                <Select
                  value={settings.functionCase}
                  onValueChange={(v) => setSetting("functionCase", v as CaseOption)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CASE_OPTIONS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Identifiers">
                <Select
                  value={settings.identifierCase}
                  onValueChange={(v) =>
                    setSetting("identifierCase", v as CaseOption)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CASE_OPTIONS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field label="Logical operators (AND/OR)">
              <Select
                value={settings.logicalOperatorNewline}
                onValueChange={(v) =>
                  setSetting("logicalOperatorNewline", v as LogicalOperatorNewline)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LOGICAL_NEWLINE.map((d) => (
                    <SelectItem key={d.value} value={d.value}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Lines between queries">
              <input
                type="number"
                min={0}
                max={5}
                value={settings.linesBetweenQueries}
                onChange={(e) =>
                  setSetting(
                    "linesBetweenQueries",
                    Math.max(0, Number(e.target.value) || 0),
                  )
                }
                className={numberInputClass}
              />
            </Field>

            <div className="flex flex-col gap-1 rounded-md border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <ToggleField
                label="Use tabs"
                hint="Indent with tab characters"
                checked={settings.useTabs}
                onCheckedChange={(v) => setSetting("useTabs", v)}
              />
              <ToggleField
                label="Dense operators"
                hint="No space around operators"
                checked={settings.denseOperators}
                onCheckedChange={(v) => setSetting("denseOperators", v)}
              />
              <ToggleField
                label="Newline before semicolon"
                checked={settings.newlineBeforeSemicolon}
                onCheckedChange={(v) => setSetting("newlineBeforeSemicolon", v)}
              />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 justify-start border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to defaults
          </Button>
        </div>
      </div>
    </aside>
  );
}
