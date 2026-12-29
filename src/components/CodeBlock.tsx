import { useMemo, useState } from "react";
import { highlight } from "sugar-high";
import { copyText } from "../lib/copy";

export type CodeLang = "rust" | "toml" | "yaml" | "shell" | "ini" | "text";

const langMap: Record<CodeLang, "rust" | "toml" | "yaml" | "shell" | "plaintext"> = {
  rust: "rust",
  toml: "toml",
  yaml: "yaml",
  shell: "shell",
  ini: "plaintext",
  text: "plaintext",
};

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

type CodeBlockProps = {
  code: string;
  lang?: CodeLang;
  label?: string;
  className?: string;
  compact?: boolean;
};

export function CodeBlock({
  code,
  lang = "rust",
  label = "Rust",
  className = "",
  compact = false,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const clean = useMemo(() => code.replace(/\n$/, ""), [code]);
  const html = useMemo(() => {
    try {
      return highlight(clean, { lang: langMap[lang] });
    } catch {
      return escapeHtml(clean);
    }
  }, [clean, lang]);

  const handleCopy = async () => {
    try {
      await copyText(clean);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={`codeblock ${compact ? "codeblock--compact" : ""} ${className}`}>
      <div className="codeblock__bar">
        <span className="codeblock__label">
          <i aria-hidden="true" />
          {label}
        </span>
        <button
          className="copy-btn"
          type="button"
          onClick={handleCopy}
          aria-label={`复制 ${label}`}
        >
          <span aria-live="polite">{copied ? "已复制" : "复制"}</span>
        </button>
      </div>
      <pre className="codeblock__pre" tabIndex={0} aria-label={`${label} 代码`}>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}
