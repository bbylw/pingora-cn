import type { CSSProperties, ReactNode } from "react";
import { useInView } from "../lib/hooks";

type SectionHeaderProps = {
  index: string;
  latin: string;
  title: ReactNode;
  lede?: ReactNode;
  id?: string;
};

export function SectionHeader({ index, latin, title, lede, id }: SectionHeaderProps) {
  return (
    <header className="section-head" id={id}>
      <div className="section-head__mark" aria-hidden="true">
        <span className="section-head__index">{index}</span>
        <span className="section-head__latin">{latin}</span>
      </div>
      <div className="section-head__main">
        <h2 className="section-head__title">{title}</h2>
        {lede ? <p className="section-head__lede">{lede}</p> : null}
      </div>
    </header>
  );
}

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article" | "header";
};

export function Reveal({ children, className = "", delay = 0, as = "div" }: RevealProps) {
  const { ref, entered } = useInView<HTMLDivElement>();
  const Tag = as as "div";
  const style = { "--reveal-delay": `${delay}ms` } as CSSProperties;
  return (
    <Tag ref={ref} className={`reveal ${entered ? "is-visible" : ""} ${className}`} style={style}>
      {children}
    </Tag>
  );
}
