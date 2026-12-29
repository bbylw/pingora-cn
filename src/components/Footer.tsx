import { LogoMark } from "./Logo";

const columns = [
  {
    title: "本页章节",
    latin: "ON THIS PAGE",
    links: [
      { label: "为什么是 Pingora", href: "#ethos" },
      { label: "请求的生命周期", href: "#phases" },
      { label: "轮询演练台", href: "#lab" },
      { label: "crate 图谱", href: "#crates" },
      { label: "快速开始", href: "#start" },
      { label: "随身手册", href: "#manual" },
      { label: "版本记录", href: "#releases" },
    ],
  },
  {
    title: "项目",
    latin: "SOURCE & DOCS",
    links: [
      { label: "cloudflare/pingora", href: "https://github.com/cloudflare/pingora" },
      {
        label: "load_balancer 示例",
        href: "https://github.com/cloudflare/pingora/tree/main/pingora-proxy/examples",
      },
      { label: "API 文档 · docs.rs", href: "https://docs.rs/pingora" },
      {
        label: "Apache-2.0 许可证",
        href: "https://github.com/cloudflare/pingora/blob/main/LICENSE",
      },
    ],
  },
  {
    title: "延伸阅读",
    latin: "FROM THE BLOG",
    links: [
      {
        label: "Pingora 开源：HTTP/2、gRPC 与更多",
        href: "https://blog.cloudflare.com/pingora-open-source",
      },
      {
        label: "我们如何构建连接 Cloudflare 与互联网的代理",
        href: "https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/",
      },
    ],
  },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <LogoMark size={38} className="site-footer__mark" />
            <p className="mono-label">CLOUDFLARE · RUST · APACHE-2.0</p>
            <p className="site-footer__line">
              为互联网规模而生的
              <br />
              可编程网络框架。
            </p>
          </div>
          <div className="site-footer__cols">
            {columns.map((column) => (
              <div key={column.title} className="site-footer__col">
                <p className="site-footer__col-title">
                  {column.title}
                  <span>{column.latin}</span>
                </p>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        {...(link.href.startsWith("http")
                          ? { target: "_blank", rel: "noreferrer noopener" }
                          : {})}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="site-footer__word" aria-hidden="true">
          Pingora
        </div>

        <div className="site-footer__base">
          <p>Pingora 由 Cloudflare 开源，采用 Apache-2.0 许可。</p>
          <p>页面内容对应 v0.9.0（2026-09-04）。</p>
          <a href="#top">回到顶部</a>
        </div>
      </div>
    </footer>
  );
}
