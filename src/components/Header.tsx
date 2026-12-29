import { useEffect, useRef, useState } from "react";
import { LogoMark } from "./Logo";

const navItems = [
  { id: "phases", label: "阶段", latin: "Phases" },
  { id: "lab", label: "演练", latin: "Lab" },
  { id: "crates", label: "生态", latin: "Crates" },
  { id: "start", label: "开始", latin: "Start" },
  { id: "manual", label: "手册", latin: "Manual" },
  { id: "releases", label: "版本", latin: "Releases" },
];

const GITHUB_URL = "https://github.com/cloudflare/pingora";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const progressRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        setScrolled(window.scrollY > 24);
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${ratio})`;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-28% 0px -58% 0px", threshold: [0, 0.1, 0.3, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <div className="site-header__inner">
        <a className="brand" href="#top" aria-label="Pingora 首页" onClick={() => setOpen(false)}>
          <LogoMark size={28} className="brand__mark" />
          <span className="brand__word">Pingora</span>
          <span className="brand__tag">for systems</span>
        </a>

        <nav className="site-nav" aria-label="页面章节">
          <ul>
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={active === item.id ? "is-active" : ""}
                  aria-current={active === item.id ? "true" : undefined}
                >
                  <span className="site-nav__zh">{item.label}</span>
                  <span className="site-nav__en">{item.latin}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <a className="ghost-link" href={GITHUB_URL} target="_blank" rel="noreferrer noopener">
            GitHub
          </a>
          <a className="pill-link" href="#start">
            开始构建
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={open ? "关闭菜单" : "打开菜单"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>
        <span className="site-header__progress" ref={progressRef} aria-hidden="true" />
      </div>

      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <nav aria-label="移动端章节导航">
          <ol>
            {navItems.map((item, index) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={() => setOpen(false)}>
                  <span className="mobile-menu__no">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mobile-menu__label">{item.label}</span>
                  <span className="mobile-menu__latin">{item.latin}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mobile-menu__foot">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer noopener">
            cloudflare/pingora
          </a>
          <span>Apache-2.0 · v0.9.0</span>
        </div>
      </div>
    </header>
  );
}
