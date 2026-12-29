import { Switchyard } from "./Switchyard";

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="kicker">
            <i aria-hidden="true" />
            CLOUDFLARE · RUST FRAMEWORK · APACHE-2.0
          </p>

          <div className="hero__word" aria-hidden="true">
            Pingora
          </div>

          <h1 className="hero__headline">
            让每一次请求，
            <br />
            在道岔间<span className="hero__accent">准时通过</span>。
          </h1>

          <p className="hero__lead">
            Pingora 是 Cloudflare 开源的 Rust
            框架，用来构建快速、可靠、可编程的网络系统。它把代理的每一个阶段都开放成钩子，让流量调度成为可以亲手打磨的工程。
          </p>

          <div className="hero__cta">
            <a className="btn btn--ink" href="#phases">
              读取请求生命周期
            </a>
            <a className="text-link" href="#start">
              从零搭一个负载均衡器
            </a>
          </div>

          <dl className="hero__facts">
            <div>
              <dt>最新版本</dt>
              <dd>v0.9.0</dd>
            </div>
            <div>
              <dt>发布日期</dt>
              <dd>2026-09-04</dd>
            </div>
            <div>
              <dt>最低 Rust</dt>
              <dd>1.85</dd>
            </div>
            <div>
              <dt>系统</dt>
              <dd>Linux Tier 1</dd>
            </div>
          </dl>
        </div>

        <div className="hero__stage">
          <Switchyard />
        </div>
      </div>
    </section>
  );
}
