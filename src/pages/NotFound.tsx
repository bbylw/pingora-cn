import { Link, usePageMeta } from "../lib/router";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";

export function NotFound() {
  usePageMeta(
    "页面未找到 · Pingora",
    "这条路径没有匹配的页面。回到 Pingora 首页或打开工程手册继续浏览。",
    "/404",
  );

  return (
    <div className="landing">
      <SiteHeader />
      <main id="main" className="notfound">
        <div className="container notfound__inner">
          <span className="mono-label">ERROR / 404</span>
          <div className="notfound__code" aria-hidden="true">
            404
          </div>
          <h1>
            这条路径，
            <br />
            没有匹配的<span className="accent">路由</span>。
          </h1>
          <p>检查一下地址，或者从下面两个入口重新出发。</p>
          <div className="hero-actions">
            <Link className="btn btn--primary btn--lg" to="/">
              回到首页
            </Link>
            <Link className="btn btn--ghost btn--lg" to="/docs">
              打开工程手册
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
