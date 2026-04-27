"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Copy,
  Download,
  Trash2,
  Check,
  AlertCircle,
  Sun,
  Moon,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsSidebar } from "@/components/settings-sidebar";
import { useSettings } from "@/lib/store";
import { formatSql } from "@/lib/format";
import { useApplyTheme, useTheme } from "@/lib/theme";

const SqlEditor = dynamic(
  () => import("@/components/sql-editor").then((m) => m.SqlEditor),
  { ssr: false },
);

const STORAGE_KEY = "tidyql:input";
const SAMPLE = `select u.id, u.email, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.created_at > '2025-01-01' group by u.id, u.email having count(o.id) > 3 order by orders desc;`;

export default function Page() {
  useApplyTheme();
  const settings = useSettings((s) => s.settings);
  const theme = useTheme((s) => s.theme);
  const toggleTheme = useTheme((s) => s.toggle);
  const [input, setInput] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? window.localStorage.getItem(STORAGE_KEY)
        : null;
    setInput(saved ?? SAMPLE);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, input);
  }, [input, hydrated]);

  const result = useMemo(() => formatSql(input, settings), [input, settings]);

  async function handleCopy() {
    if (!result.output) return;
    await navigator.clipboard.writeText(result.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleDownload() {
    if (!result.output) return;
    const blob = new Blob([result.output], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "query.sql";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleClear() {
    setInput("");
  }

  return (
    <div className="flex h-dvh flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-baseline gap-3">
          <h1 className="text-lg font-semibold tracking-tight">TidyQL</h1>
          <span className="hidden text-xs text-zinc-500 sm:inline">
            Local SQL formatter. Fully local. Nothing leaves your browser
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant={settingsOpen ? "primary" : "secondary"}
            size="sm"
            onClick={() => setSettingsOpen((o) => !o)}
            aria-expanded={settingsOpen}
            aria-controls="formatting-sidebar"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Settings
          </Button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-2">
          <section className="flex min-h-0 min-w-0 flex-col border-b border-zinc-200 dark:border-zinc-800 lg:border-b-0 lg:border-r">
            <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Input
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                disabled={!input}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
            </div>
            <div className="min-h-0 flex-1">
              {hydrated && (
                <SqlEditor
                  value={input}
                  onChange={setInput}
                  placeholder="Paste your SQL here…"
                  ariaLabel="SQL input"
                  theme={theme}
                />
              )}
            </div>
          </section>

          <section className="flex min-h-0 min-w-0 flex-col">
            <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Formatted
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopy}
                  disabled={!result.output}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleDownload}
                  disabled={!result.output}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </Button>
              </div>
            </div>
            <div className="min-h-0 flex-1">
              {hydrated && (
                <SqlEditor
                  value={result.ok ? result.output : ""}
                  readOnly
                  placeholder="Formatted SQL will appear here…"
                  ariaLabel="Formatted SQL output"
                  theme={theme}
                />
              )}
            </div>
            {!result.ok && result.error && (
              <div className="flex shrink-0 items-start gap-2 border-t border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <code className="whitespace-pre-wrap break-words font-mono">
                  {result.error}
                </code>
              </div>
            )}
          </section>
        </div>

        <div id="formatting-sidebar" className="contents">
          <SettingsSidebar
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
          />
        </div>
      </main>
    </div>
  );
}
