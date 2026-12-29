import { Link, usePageMeta } from "../lib/router";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { Hero } from "../components/landing/Hero";
import { Ticker } from "../components/landing/Ticker";
import { Capabilities } from "../components/landing/Capabilities";
import { FailoverBench } from "../components/landing/FailoverBench";
import { CtaSection, DocsPreview, ReleaseBand } from "../components/landing/LandingSections";

export function LandingPage() {
  usePageMeta(
    "Pingora — 让每一次请求，按你的规则穿过网络",
    "Pingora 是 Cloudflare 开源的 Rust 网络框架：15 个可编程阶段、24 个 crate、4 种 TLS 后端，支撑每秒 4000 万次请求。",
    "/",
  );

  return (
    <div className="landing">
      <SiteHeader />
      <main id="main">
        <Hero />
        <Ticker />
        <Capabilities />

        <section className="section bench-sec" id="bench">
          <div className="container">
            <div className="sec-head sec-head--bench">
              <div className="sec-head__meta">
                <span className="sec-no">02</span>
                <span className="sec-kicker">FAILOVER BENCH</span>
              </div>
              <div className="sec-head__main">
                <h2>
                  把故障，
                  <br />
                  <span className="accent">亲手演一遍</span>。
                </h2>
                <p>
                  Round Robin
                  依次挑选三个后端，其中一个故意不可达。切换健康检查，看轮询是跳过它，还是在它身上撞出
                  502。
                </p>
              </div>
            </div>

            <FailoverBench />

            <p className="bench-caption">
              这是对 Round Robin
              健康检查行为的示意：开启健康检查时，已标记故障的节点会被跳过；关闭后，轮询仍会选中
              127.0.0.1:343，并得到 502。完整实现见
              <Link to="/docs/failover" className="inline-link">
                「负载均衡与故障转移」
              </Link>
              一章。
            </p>
          </div>
        </section>

        <DocsPreview />
        <ReleaseBand />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
