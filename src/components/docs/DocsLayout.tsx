import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { adjacentDocs, docGroups, type DocEntry, type TocItem } from "../../data/docs";
import { Link, navigate, usePageMeta, useRoute } from "../../lib/router";
import { searchShortcut } from "../../lib/platform";
import { Brand } from "../ui/Logo";
import { CloseIcon, GitHubIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from "../ui/Icons";
import { SearchDialog } from "./SearchDialog";
import { DocsTocContext } from "./toc-context";

type Theme = "night" | "paper";

function SidebarContent({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  return (
    <div className="docs-side__inner">
      <Link
        to="/docs"
        className={`docs-side__home ${path === "/docs" ? "is-active" : ""}`}
        onClick={onNavigate}
        aria-current={path === "/docs" ? "page" : undefined}
      >
        <svg viewBox="0 0 18 18" aria-hidden="true">
          <rect x="1.5" y="1.5" width="6" height="6" rx="1.4" />
          <rect x="10.5" y="1.5" width="6" height="6" rx="1.4" />
          <rect x="1.5" y="10.5" width="6" height="6" rx="1.4" />
          <rect x="10.5" y="10.5" width="6" height="6" rx="1.4" />
        </svg>
        <span>文档首页</span>
      </Link>

      <nav className="docs-nav" aria-label="文档章节">
        {docGroups.map((group) => (
          <div className="docs-nav__group" key={group.id}>
            <div className="docs-nav__head">
              <span>{group.label}</span>
              <em>{group.latin}</em>
            </div>
            <ul>
              {group.docs.map((item) => {
                const active = item.path === path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={active ? "is-active" : ""}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavigate}
                    >
                      <span className="docs-nav__no">{item.no}</span>
                      <span>{item.navTitle}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="docs-side__card">
        <div className="docs-side__card-top">
          <span className="mono-label">CURRENT RELEASE</span>
          <strong>v0.9.0</strong>
          <span>2026-09-04</span>
        </div>
        <div className="docs-side__card-links">
          <a href="https://github.com/cloudflare/pingora" target="_blank" rel="noreferrer">
            <GitHubIcon size={14} />
            查看项目
          </a>
          <Link to="/docs/releases" onClick={onNavigate}>
            版本记录
          </Link>
        </div>
      </div>
    </div>
  );
}

function OnThisPage({ items, path }: { items: TocItem[]; path: string }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const node = document.getElementById(item.id);
        if (node && node.getBoundingClientRect().top <= 132) current = item.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  return (
    <nav className="on-page" aria-label="本页目录">
      <span className="on-page__title">本页目录</span>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={active === item.id ? "is-active" : ""}
              onClick={(event) => {
                event.preventDefault();
                navigate(`${path}#${item.id}`);
              }}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DocPager({ doc }: { doc: DocEntry }) {
  const { prev, next } = adjacentDocs(doc);

  return (
    <nav className="doc-pager" aria-label="章节翻页">
      {prev ? (
        <Link className="doc-pager__card" to={prev.path}>
          <span className="mono-label">上一章</span>
          <strong>{prev.navTitle}</strong>
          <em>{prev.latin}</em>
        </Link>
      ) : (
        <span className="doc-pager__ghost" aria-hidden="true" />
      )}
      {next ? (
        <Link className="doc-pager__card doc-pager__card--next" to={next.path}>
          <span className="mono-label">下一章</span>
          <strong>{next.navTitle}</strong>
          <em>{next.latin}</em>
        </Link>
      ) : (
        <span className="doc-pager__ghost" aria-hidden="true" />
      )}
    </nav>
  );
}

export function DocsLayout({
  doc,
  toc,
  children,
}: {
  doc: DocEntry;
  toc: TocItem[];
  children: ReactNode;
}) {
  const route = useRoute();
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const sideRef = useRef<HTMLElement | null>(null);
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);
  const drawerBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerWasOpen = useRef(false);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return window.localStorage.getItem("pingora-docs-theme") === "paper" ? "paper" : "night";
    } catch {
      return "night";
    }
  });

  const metaTitle = doc.kind === "home" ? "Pingora 工程手册" : `${doc.navTitle} · Pingora 文档`;
  usePageMeta(metaTitle, doc.lede, doc.path);

  useEffect(() => {
    try {
      window.localStorage.setItem("pingora-docs-theme", theme);
    } catch {
      /* storage may be unavailable in private mode */
    }
  }, [theme]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.head
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "paper" ? "#f1eee4" : "#080a08");
    document.head
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute("content", theme === "paper" ? "light" : "dark");
  }, [theme]);

  useLayoutEffect(() => {
    return () => {
      delete document.documentElement.dataset.theme;
      document.head.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#080a08");
      document.head.querySelector('meta[name="color-scheme"]')?.setAttribute("content", "dark");
    };
  }, []);

  useEffect(() => {
    setNavOpen(false);
    setSearchOpen(false);
  }, [route.path, route.hash]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!navOpen) {
      if (drawerWasOpen.current) {
        drawerWasOpen.current = false;
        drawerBtnRef.current?.focus();
      }
      return;
    }
    drawerWasOpen.current = true;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNavOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const panel = drawerPanelRef.current;
      if (!panel) return;
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      const current = document.activeElement;
      if (event.shiftKey && (current === first || !panel.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [navOpen]);

  // Keep the active chapter visible inside the sticky sidebar.
  useEffect(() => {
    const side = sideRef.current;
    if (!side || side.clientHeight === 0) return;
    const active = side.querySelector<HTMLElement>(".docs-nav a.is-active");
    if (!active) return;
    const box = side.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.top < box.top + 16) side.scrollTop -= box.top + 16 - item.top;
    else if (item.bottom > box.bottom - 16) side.scrollTop += item.bottom - (box.bottom - 16);
  }, [doc.path]);

  // Reading progress rail under the sticky header.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const bar = progressRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 12 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${value.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [route.path, route.hash]);

  return (
    <div className="docs-shell" data-theme={theme} data-doc={doc.slug || "home"}>
      <header className="docs-head">
        <div className="docs-head__inner">
          <div className="docs-head__left">
            <button
              ref={drawerBtnRef}
              type="button"
              className="docs-icon-btn docs-menu-btn"
              aria-label="打开文档目录"
              aria-expanded={navOpen}
              onClick={() => setNavOpen(true)}
            >
              <MenuIcon size={19} />
            </button>
            <Brand compact />
            <span className="docs-head__divider" aria-hidden="true">
              /
            </span>
            <Link className="docs-head__label" to="/docs">
              文档
            </Link>
            <span className="docs-head__title">{doc.kind === "home" ? "首页" : doc.navTitle}</span>
          </div>

          <button
            type="button"
            className="docs-search-btn"
            onClick={() => setSearchOpen(true)}
            aria-label={`搜索文档（${searchShortcut}）`}
          >
            <SearchIcon size={16} />
            <span>搜索文档…</span>
            <kbd>{searchShortcut}</kbd>
          </button>

          <div className="docs-head__actions">
            <button
              type="button"
              className="docs-icon-btn docs-theme-btn"
              onClick={() => setTheme((value) => (value === "night" ? "paper" : "night"))}
              aria-label={theme === "night" ? "切换到暖纸阅读模式" : "切换到夜间模式"}
              title={theme === "night" ? "暖纸阅读" : "夜间模式"}
            >
              {theme === "night" ? <SunIcon size={16} /> : <MoonIcon size={16} />}
              <span>{theme === "night" ? "暖纸" : "夜间"}</span>
            </button>
            <a
              className="docs-icon-btn docs-gh"
              href="https://github.com/cloudflare/pingora"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub 源码"
            >
              <GitHubIcon size={17} />
            </a>
            <Link className="docs-head__home-link" to="/">
              产品首页
            </Link>
          </div>
        </div>
        <div className="docs-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </header>

      <div className="docs-body">
        <aside className="docs-side" aria-label="文档目录" ref={sideRef}>
          <SidebarContent path={doc.path} />
        </aside>

        {navOpen ? (
          <div className="docs-drawer">
            <button
              type="button"
              className="docs-drawer__backdrop"
              aria-label="关闭文档目录"
              onClick={() => setNavOpen(false)}
            />
            <div
              ref={drawerPanelRef}
              className="docs-drawer__panel"
              role="dialog"
              aria-modal="true"
              aria-label="文档目录"
            >
              <div className="docs-drawer__head">
                <span>文档目录</span>
                <button
                  type="button"
                  className="docs-icon-btn"
                  aria-label="关闭文档目录"
                  onClick={() => setNavOpen(false)}
                  autoFocus
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <SidebarContent path={doc.path} onNavigate={() => setNavOpen(false)} />
            </div>
          </div>
        ) : null}

        <div className={`docs-main ${toc.length === 0 ? "docs-main--wide" : ""}`}>
          <DocsTocContext.Provider value={{ toc, path: doc.path }}>
            <main id="main" className="docs-content">
              <div className="docs-view" key={doc.slug || "home"}>
                {children}
                <DocPager doc={doc} />
              </div>
            </main>
          </DocsTocContext.Provider>
          {toc.length > 0 ? (
            <aside className="docs-toc">
              <OnThisPage items={toc} path={doc.path} />
            </aside>
          ) : null}
        </div>
      </div>

      <footer className="docs-foot">
        <div className="docs-foot__inner">
          <span>© 2026 Pingora · Apache-2.0</span>
          <div>
            <a href="https://github.com/cloudflare/pingora" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a
              href="https://github.com/cloudflare/pingora/blob/main/LICENSE"
              target="_blank"
              rel="noreferrer"
            >
              许可证
            </a>
            <Link to="/">产品首页</Link>
          </div>
        </div>
      </footer>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
