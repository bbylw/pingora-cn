import { useEffect, useState } from "react";
import { Link, useRoute } from "../lib/router";
import { Brand } from "./ui/Logo";
import { CloseIcon, GitHubIcon, MenuIcon } from "./ui/Icons";

const links = [
  { label: "能力", to: "/#capabilities" },
  { label: "故障演练", to: "/#bench" },
  { label: "文档", to: "/docs" },
  { label: "版本", to: "/#releases" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const route = useRoute();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [route.path, route.hash]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <header className={`site-head ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
        <div className="container site-head__inner">
          <div className="site-head__left">
            <Brand />
            <span className="version-tag">v0.9.0</span>
          </div>
          <nav className="site-head__nav" aria-label="页面导航">
            {links.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="site-head__actions">
            <a
              className="head-ghost"
              href="https://github.com/cloudflare/pingora"
              target="_blank"
              rel="noreferrer"
            >
              <GitHubIcon size={16} />
              <span>GitHub</span>
            </a>
            <Link className="btn btn--sm btn--primary" to="/docs/quick-start">
              快速开始
            </Link>
            <button
              className="head-burger"
              type="button"
              aria-label={open ? "关闭菜单" : "打开菜单"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className={`mobile-menu ${open ? "is-open" : ""}`} hidden={!open}>
        <nav className="mobile-menu__nav" aria-label="移动端导航">
          {links.map((item, index) => (
            <Link key={item.to} to={item.to} style={{ transitionDelay: `${index * 35}ms` }}>
              <span className="mobile-menu__no">0{index + 1}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <a
            className="btn btn--ghost"
            href="https://github.com/cloudflare/pingora"
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon size={16} />
            GitHub
          </a>
          <Link className="btn btn--primary" to="/docs/quick-start">
            阅读快速开始
          </Link>
        </div>
      </div>
    </>
  );
}
