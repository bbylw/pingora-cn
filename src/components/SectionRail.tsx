import { useEffect, useState } from "react";

const sections = [
  { id: "top", label: "开篇" },
  { id: "ethos", label: "为什么" },
  { id: "phases", label: "阶段" },
  { id: "lab", label: "演练" },
  { id: "crates", label: "生态" },
  { id: "start", label: "开始" },
  { id: "manual", label: "手册" },
  { id: "releases", label: "版本" },
];

export function SectionRail() {
  const [active, setActive] = useState("top");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const nodes = sections
      .map((section) => document.getElementById(section.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.05, 0.2] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="section-rail" aria-label="章节进度">
      <ol>
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className={active === section.id ? "is-active" : ""}
              aria-current={active === section.id ? "true" : undefined}
              aria-label={`${section.label}章节`}
            >
              <span className="section-rail__no">{String(index).padStart(2, "0")}</span>
              <span className="section-rail__tick" aria-hidden="true" />
              <span className="section-rail__label">{section.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
