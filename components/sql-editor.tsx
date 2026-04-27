"use client";

import { useEffect, useRef } from "react";
import { EditorState, Compartment, type Extension } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { sql } from "@codemirror/lang-sql";
import { bracketMatching, indentOnInput, syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
import { cn } from "@/lib/utils";
import type { Theme } from "@/lib/theme";

interface SqlEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel: string;
  theme: Theme;
}

const lightTheme: Extension = [
  EditorView.theme(
    {
      "&": { backgroundColor: "#ffffff", color: "#18181b" },
      ".cm-gutters": {
        backgroundColor: "#fafafa",
        color: "#a1a1aa",
        border: "none",
        borderRight: "1px solid #e4e4e7",
      },
      ".cm-activeLine": { backgroundColor: "#f4f4f5" },
      ".cm-activeLineGutter": { backgroundColor: "#f4f4f5" },
      ".cm-cursor": { borderLeftColor: "#18181b" },
      ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection":
        { backgroundColor: "#d4d4d8 !important" },
    },
    { dark: false },
  ),
  syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
];

function themeExtension(theme: Theme): Extension {
  return theme === "dark" ? oneDark : lightTheme;
}

export function SqlEditor({
  value,
  onChange,
  readOnly = false,
  placeholder,
  className,
  ariaLabel,
  theme,
}: SqlEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const readOnlyCompartment = useRef(new Compartment());
  const themeCompartment = useRef(new Compartment());

  onChangeRef.current = onChange;

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        history(),
        bracketMatching(),
        indentOnInput(),
        highlightActiveLine(),
        sql(),
        themeCompartment.current.of(themeExtension(theme)),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        readOnlyCompartment.current.of(EditorState.readOnly.of(readOnly)),
        EditorView.lineWrapping,
        EditorView.theme({
          "&": { height: "100%", fontSize: "13px" },
          ".cm-scroller": { fontFamily: "var(--font-geist-mono), ui-monospace, monospace" },
          ".cm-content": { padding: "12px 0" },
          "&.cm-focused": { outline: "none" },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current?.(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartment.current.reconfigure(
        EditorState.readOnly.of(readOnly),
      ),
    });
  }, [readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartment.current.reconfigure(themeExtension(theme)),
    });
  }, [theme]);

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <div
        ref={hostRef}
        role="textbox"
        aria-label={ariaLabel}
        aria-readonly={readOnly}
        className="h-full w-full"
      />
      {placeholder && !value && (
        <div className="pointer-events-none absolute left-[52px] top-3 font-mono text-[13px] text-zinc-400 dark:text-zinc-500">
          {placeholder}
        </div>
      )}
    </div>
  );
}
