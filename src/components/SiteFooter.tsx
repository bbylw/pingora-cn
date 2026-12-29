import { Link } from "../lib/router";
import { useReducedMotion } from "../lib/hooks";
import { Brand } from "./ui/Logo";

const columns = [
  {
    title: "文档",
    links: [
      { label: "快速开始", to: "/docs/quick-start" },
      { label: "编程模型", to: "/docs/overview" },
      { label: "请求生命周期", to: "/docs/lifecycle" },
      { label: "负载均衡与故障转移", to: "/docs/failover" },
      { label: "连接池与复用", to: "/docs/pooling" },
    ],
  },
  {
    title: "参考",
    links: [
      { label: "Crate 图谱", to: "/docs/crates" },
      { label: "版本记录", to: "/docs/releases" },
      {
        label: "示例目录",
        href: "https://github.com/cloudflare/pingora/tree/main/pingora-proxy/examples",
      },
      {
        label: "用户指南",
        href: "https://github.com/cloudflare/pingora/blob/main/docs/user_guide/index.md",
      },
      {
        label: "开源公告",
        href: "https://blog.cloudflare.com/pingora-open-source",
      },
    ],
  },
  {
    title: "项目",
    links: [
      { label: "GitHub 源码", href: "https://github.com/cloudflare/pingora" },
      { label: "Apache-2.0 许可", href: "https://github.com/cloudflare/pingora/blob/main/LICENSE" },
      {
        label: "参与贡献",
        href: "https://github.com/cloudflare/pingora/blob/main/.github/CONTRIBUTING.md",
      },
      { label: "问题反馈", href: "https://github.com/cloudflare/pingora/issues" },
    ],
  },
];

export function SiteFooter() {
  const reduced = useReducedMotion();

  const backToTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <footer className="site-foot">
      <div className="container">
        <div className="site-foot__top">
          <div className="site-foot__brand">
            <Brand />
            <p>
              可编程的 Rust 网络框架。
              <br />
              让每一次请求，按你的规则穿过网络。
            </p>
            <div className="site-foot__badges">
              <span>v0.9.0</span>
              <span>Apache-2.0</span>
              <span>Rust 1.85+</span>
            </div>
          </div>

          <nav className="site-foot__cols" aria-label="页脚导航">
            {columns.map((column) => (
              <div className="site-foot__col" key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) =>
                    "to" in link && link.to ? (
                      <li key={link.label}>
                        <Link to={link.to}>{link.label}</Link>
                      </li>
                    ) : (
                      <li key={link.label}>
                        <a href={link.href} target="_blank" rel="noreferrer">
                          {link.label}
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="site-foot__mark" aria-hidden="true">
          PINGORA
        </div>

        <div className="site-foot__bottom">
          <span>© 2026 Pingora · 基于 Rust 构建 · Apache-2.0</span>
          <span className="site-foot__note">Cloudflare 开源 · 社区工程手册</span>
          <button type="button" className="site-foot__top-btn" onClick={backToTop}>
            回到顶部
          </button>
        </div>
      </div>
    </footer>
  );
}
