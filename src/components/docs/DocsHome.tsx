import { useEffect, useRef, useState } from "react";
import { Link } from "../../lib/router";
import { copyText } from "../../lib/copy";
import { topology } from "../../data/crates";
import { CheckIcon, CopyIcon } from "../ui/Icons";

const INSTALL = "cargo add pingora --features openssl,lb";

const topoRows = [
  { key: "server" as const, no: "01" },
  { key: "service" as const, no: "02" },
  { key: "proxy" as const, no: "03" },
  { key: "peer" as const, no: "04" },
];

const paths = [
  {
    no: "01",
    title: "第一次写代理",
    note: "先跑起来，再看清一个请求如何穿过代理。",
    steps: [
      { no: "01", title: "快速开始", to: "/docs/quick-start", latin: "QUICK START" },
      { no: "02", title: "编程模型", to: "/docs/overview", latin: "MENTAL MODEL" },
      { no: "03", title: "请求生命周期", to: "/docs/lifecycle", latin: "LIFECYCLE" },
    ],
  },
  {
    no: "02",
    title: "准备上线",
    note: "把 TLS、负载均衡、连接池与升级链路逐个补齐。",
    steps: [
      { no: "04", title: "TLS 与后端 Peer", to: "/docs/peer", latin: "PEER & TLS" },
      { no: "07", title: "负载均衡与故障转移", to: "/docs/failover", latin: "FAILOVER" },
      { no: "08", title: "连接池与复用", to: "/docs/pooling", latin: "POOLING" },
      { no: "10", title: "启动、停止与升级", to: "/docs/operations", latin: "OPERATIONS" },
      { no: "11", title: "配置与可观测性", to: "/docs/runtime", latin: "RUNTIME" },
    ],
  },
  {
    no: "03",
    title: "深入底层",
    note: "接管请求、理解错误与内部调度，再按层挑 crate。",
    steps: [
      { no: "09", title: "接管请求", to: "/docs/takeover", latin: "TAKEOVER" },
      { no: "06", title: "错误处理", to: "/docs/errors", latin: "ERRORS" },
      { no: "05", title: "请求上下文 CTX", to: "/docs/ctx", latin: "CTX" },
      { no: "12", title: "内部机制", to: "/docs/internals", latin: "INTERNALS" },
      { no: "13", title: "Crate 图谱", to: "/docs/crates", latin: "CRATE ATLAS" },
    ],
  },
];

export function DocsHome() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await copyText(INSTALL);
      setCopied(true);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="doc-home">
      <header className="doc-home__hero">
        <div className="doc-home__copy">
          <p className="kicker">
            <span className="pulse-dot" aria-hidden="true" />
            PINGORA DOCS
            <span className="kicker__sep">/</span>
            v0.9.0
          </p>
          <h1 className="doc-home__title">
            从第一行，
            <br />到<span className="accent">每秒四千万次</span>。
          </h1>
          <p className="doc-home__lede">
            不只用来查签名。在这里，你可以亲手演练故障转移、拆开 24 个 crate、比较四种 TLS
            后端，再把每一个钩子写成自己的规则。
          </p>
          <div className="doc-home__actions">
            <Link className="btn btn--primary btn--lg" to="/docs/quick-start">
              快速开始
            </Link>
            <Link className="btn btn--ghost btn--lg" to="/docs/lifecycle">
              查看十五个阶段
            </Link>
          </div>
          <div className="install-line">
            <span className="install-line__prompt" aria-hidden="true">
              $
            </span>
            <code>{INSTALL}</code>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? "已复制安装命令" : "复制安装命令"}
            >
              {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
              <span aria-live="polite">{copied ? "已复制" : "复制"}</span>
            </button>
          </div>
          <div className="doc-home__stats">
            <span>
              <b>15</b> 个阶段
            </span>
            <span>
              <b>24</b> 个 crate
            </span>
            <span>
              <b>4</b> 种 TLS 后端
            </span>
            <span>
              <b>0</b> 停机升级
            </span>
          </div>
        </div>

        <div className="doc-home__map" aria-label="Pingora 编程模型的四层结构">
          <div className="doc-map__head">
            <span className="mono-label">ARCHITECTURE / 四个名词</span>
            <span>01 → 04</span>
          </div>
          <ol>
            {topoRows.map((item) => {
              const node = topology[item.key];
              return (
                <li key={item.key}>
                  <span className="doc-map__no">{item.no}</span>
                  <div>
                    <code className="doc-map__latin">{node.latin}</code>
                    <strong>{node.title}</strong>
                    <p>{node.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="doc-map__foot">
            <span>第三层 ProxyHttp，是你最常写的地方。</span>
            <Link className="text-link" to="/docs/overview">
              读懂编程模型
            </Link>
          </div>
        </div>
      </header>

      <section className="doc-home__paths" id="reading-paths">
        <div className="doc-home__sec-head">
          <span className="mono-label">READING PATHS</span>
          <h2>按你的目标读。</h2>
          <p>三条路线，从第一次写代理，到能上线，再到拆开框架内部。</p>
        </div>
        <div className="path-grid">
          {paths.map((path) => (
            <div className="path-card" key={path.no}>
              <div className="path-card__top">
                <span className="path-card__no">{path.no}</span>
                <div>
                  <h3>{path.title}</h3>
                  <p>{path.note}</p>
                </div>
              </div>
              <ol>
                {path.steps.map((step) => (
                  <li key={step.to}>
                    <Link to={step.to}>
                      <span className="path-step__no">{step.no}</span>
                      <span className="path-step__title">{step.title}</span>
                      <em>{step.latin}</em>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="doc-home__release">
        <div>
          <span className="mono-label">LATEST RELEASE / 0.9.0 · 2026-09-04</span>
          <h2>连接池重写，源站模块系统登场。</h2>
          <p>
            分片存储与真正的全局 LRU、upstream module 体系、HTTP 成帧加固、独立 Prometheus
            crate，以及更稳的关停升级链路。
          </p>
        </div>
        <Link className="btn btn--ghost" to="/docs/releases">
          查看全部版本记录
        </Link>
      </section>
    </article>
  );
}
