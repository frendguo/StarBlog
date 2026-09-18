"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

// Client-side keyword filter for the /writing list.
//
// We don't lift the post list into client state — the server still renders
// every row, year header, and excerpt. Instead each row carries a
// `data-search` attribute (lower-cased "title slug tag" haystack), and this
// component flips an attribute / class on rows + year groups + the empty
// state to hide non-matches. That keeps SEO + first paint identical to the
// server-rendered version, costs ~0 bundle weight, and stays correct even if
// the URL filter (?tag=…) is also active.
//
// Treats the query as a whitespace-separated AND of substrings, so
// "rust async" matches "Rust 异步" rows.

const ROW_SELECTOR = "[data-writing-row]";
const YEAR_SELECTOR = "[data-writing-year]";
const EMPTY_SELECTOR = "[data-writing-empty]";
const NO_MATCH_SELECTOR = "[data-writing-nomatch]";

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function WritingSearch({ totalCount }: { totalCount: number }) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const tokens = useMemo(() => tokenize(query), [query]);

  useEffect(() => {
    const rows = Array.from(
      document.querySelectorAll<HTMLElement>(ROW_SELECTOR)
    );
    const years = Array.from(
      document.querySelectorAll<HTMLElement>(YEAR_SELECTOR)
    );
    const noMatch = document.querySelector<HTMLElement>(NO_MATCH_SELECTOR);
    const emptyServerSide = document.querySelector<HTMLElement>(EMPTY_SELECTOR);

    let visibleTotal = 0;
    const visibleByYear = new Map<string, number>();

    for (const row of rows) {
      const haystack = row.dataset.search ?? "";
      const yearKey = row.dataset.year ?? "";
      const matched =
        tokens.length === 0 || tokens.every((t) => haystack.includes(t));
      row.style.display = matched ? "" : "none";
      if (matched) {
        visibleTotal++;
        visibleByYear.set(yearKey, (visibleByYear.get(yearKey) ?? 0) + 1);
      }
    }

    for (const yr of years) {
      const yearKey = yr.dataset.writingYear ?? "";
      const visible = visibleByYear.get(yearKey) ?? 0;
      yr.style.display = visible > 0 ? "" : "none";
    }

    if (noMatch) {
      // Only show the "no matches" hint while the user is actively filtering
      // and nothing matched. The server-side empty state (`[data-writing-empty]`,
      // shown when ?tag=foo has zero posts) stays in charge otherwise.
      const hasQuery = tokens.length > 0;
      noMatch.style.display =
        hasQuery && visibleTotal === 0 ? "" : "none";
    }
    if (emptyServerSide) {
      // Server rendered the "no posts under this tag" message based on the
      // current ?tag=. While the user types we suppress it so they only see
      // our search-specific empty state.
      const hasQuery = tokens.length > 0;
      emptyServerSide.style.display = hasQuery ? "none" : "";
    }
  }, [tokens]);

  // ESC clears the query; mirrors the SearchPalette ergonomic.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && document.activeElement === inputRef.current) {
        setQuery("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      style={{
        margin: "-8px 0 32px",
        display: "flex",
        gap: 12,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <label
        htmlFor={inputId}
        style={{
          fontFamily: "var(--mono)",
          fontSize: "0.6875rem",
          color: "var(--ink-4)",
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        Search
      </label>
      <input
        id={inputId}
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="标题 / slug / 标签关键字…"
        autoComplete="off"
        spellCheck={false}
        style={{
          flex: "1 1 280px",
          minWidth: 220,
          padding: "8px 12px",
          fontFamily: "var(--sans)",
          fontSize: "0.875rem",
          color: "var(--ink)",
          background: "var(--bg-soft)",
          border: "1px solid var(--rule)",
          borderRadius: 6,
          outline: "none",
        }}
      />
      <span
        style={{
          fontFamily: "var(--mono)",
          fontSize: "0.6875rem",
          color: "var(--ink-4)",
        }}
      >
        {tokens.length === 0
          ? `${totalCount} pieces`
          : "filtering…"}
      </span>
    </div>
  );
}
