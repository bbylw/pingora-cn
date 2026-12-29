import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { buildSearchIndex, type SearchEntry } from "../../data/docs";
import { navigate } from "../../lib/router";
import { SearchIcon } from "../ui/Icons";

const POPULAR = [
  "/docs/quick-start",
  "/docs/overview",
  "/docs/lifecycle",
  "/docs/peer",
  "/docs/failover",
  "/docs/crates",
  "/docs/releases",
];

function highlight(text: string, tokens: string[]): ReactNode {
  if (tokens.length === 0) return text;
  const tokenSet = new Set(tokens);
  const pattern = new RegExp(
    `(${tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  const parts = text.split(pattern);
  return parts.map((part, index) =>
    tokenSet.has(part.toLowerCase()) ? (
      <mark key={index}>{part}</mark>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function scoreEntry(entry: SearchEntry, tokens: string[]) {
  if (tokens.length === 0) return 0;
  const section = entry.section.toLowerCase();
  const page = entry.page.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (section.startsWith(token)) score += 6;
    else if (section.includes(token)) score += 4;
    if (page.includes(token)) score += 2;
    if (entry.path.toLowerCase().includes(token)) score += 2;
  }
  return score;
}

type SearchDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocus = useRef<Element | null>(null);

  const index = useMemo(() => buildSearchIndex(), []);
  const tokens = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const results = useMemo(() => {
    if (tokens.length === 0) {
      const seen = new Set<string>();
      const picked: SearchEntry[] = [];
      for (const path of POPULAR) {
        const item = index.find((entry) => entry.path === path && entry.id.endsWith("-intro"));
        if (item && !seen.has(item.id)) {
          seen.add(item.id);
          picked.push(item);
        }
      }
      return picked;
    }
    const pool = index.filter((entry) => {
      const haystack =
        `${entry.page} ${entry.section} ${entry.text} ${entry.path} ${entry.group}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
    return pool
      .map((entry, order) => ({ entry, order, score: scoreEntry(entry, tokens) }))
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .slice(0, 30)
      .map((item) => item.entry);
  }, [index, tokens]);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement;
    setQuery("");
    setActive(0);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      const target = previousFocus.current;
      if (target instanceof HTMLElement) target.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const node = document.getElementById(`search-opt-${active}`);
    node?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const choose = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    navigate(entry.path);
    onClose();
  };

  const handlePanelKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'input, button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      className="search-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        ref={panelRef}
        onKeyDown={handlePanelKey}
      >
        <h2 className="sr-only" id="search-title">
          搜索文档
        </h2>
        <div className="search-panel__input">
          <SearchIcon size={19} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((value) => (results.length ? (value + 1) % results.length : 0));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((value) =>
                  results.length ? (value - 1 + results.length) % results.length : 0,
                );
              } else if (event.key === "Enter") {
                event.preventDefault();
                choose(results[active]);
              }
            }}
            placeholder="搜索章节、阶段、crate 或版本…"
            aria-label="搜索文档"
            aria-controls="search-results"
            aria-activedescendant={results.length ? `search-opt-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="search-panel__esc"
            onClick={onClose}
            aria-label="关闭搜索"
          >
            Esc
          </button>
        </div>

        <div className="search-panel__label">
          {tokens.length > 0 ? `找到 ${results.length} 条结果` : "快速跳转"}
        </div>

        <div className="search-results" id="search-results" role="listbox" aria-label="搜索结果">
          {results.length === 0 ? (
            <div className="search-empty">
              <strong>没有找到相关内容</strong>
              <p>换一个关键词试试，例如「TLS」「TcpHealthCheck」「0.9.0」或「upstream_peer」。</p>
            </div>
          ) : (
            results.map((item, index) => (
              <button
                key={item.id}
                type="button"
                id={`search-opt-${index}`}
                role="option"
                aria-selected={index === active}
                className={`search-item ${index === active ? "is-active" : ""}`}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(item)}
                tabIndex={-1}
              >
                <span className="search-item__head">
                  <span className="search-item__group">{item.group}</span>
                  <span className="search-item__page">{highlight(item.page, tokens)}</span>
                  <span className="search-item__sep" aria-hidden="true">
                    /
                  </span>
                  <span className="search-item__section">{highlight(item.section, tokens)}</span>
                </span>
                {item.text ? (
                  <span className="search-item__text">{highlight(item.text, tokens)}</span>
                ) : null}
              </button>
            ))
          )}
        </div>

        <div className="search-panel__foot" aria-hidden="true">
          <span>
            <kbd>上下键</kbd> 选择
          </span>
          <span>
            <kbd>Enter</kbd> 打开
          </span>
          <span>
            <kbd>Esc</kbd> 关闭
          </span>
        </div>
      </div>
    </div>
  );
}
