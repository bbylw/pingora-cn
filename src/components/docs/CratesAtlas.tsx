import { useMemo, useState } from "react";
import { crateLayers, crates, topology, type CrateLayer } from "../../data/crates";
import { ExternalIcon } from "../ui/Icons";

const topoItems = [
  { key: "server" as const, no: "01" },
  { key: "service" as const, no: "02" },
  { key: "proxy" as const, no: "03" },
  { key: "peer" as const, no: "04" },
];

const featureRows = [
  { name: "openssl", desc: "默认 TLS 后端" },
  { name: "boringssl", desc: "Cloudflare 边缘同款 TLS" },
  { name: "s2n", desc: "AWS s2n-tls 后端" },
  { name: "rustls", desc: "纯 Rust TLS（实验性）" },
  { name: "lb", desc: "负载均衡与健康检查" },
  { name: "cache", desc: "HTTP 缓存与缓存锁" },
  { name: "proxy", desc: "HTTP 代理核心" },
  { name: "early_body_buffer", desc: "选路前缓冲并过滤请求体" },
];

export function CratesAtlas() {
  const [layer, setLayer] = useState<CrateLayer | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return crates.filter((crate) => {
      if (layer !== "all" && crate.layer !== layer) return false;
      if (!needle) return true;
      return `${crate.name} ${crate.role} ${crate.summary} ${crate.spec ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [layer, query]);

  const clear = () => {
    setLayer("all");
    setQuery("");
  };

  return (
    <div className="crates-doc">
      <section id="crates-topology" className="doc-section">
        <h2 className="doc-h2">先看清三层结构</h2>
        <p className="doc-p">
          Server 带着配置和所有 Service 运行；Service 监听端口；每个请求交给实现了 ProxyHttp
          的类型，最后通过 HttpPeer 连向后端。绝大多数自定义逻辑，只写在第三层。
        </p>
        <div className="topo-row">
          {topoItems.map((item, index) => {
            const node = topology[item.key];
            return (
              <div className="topo-item" key={item.key}>
                <div className="topo-card">
                  <span className="topo-card__no">{item.no}</span>
                  <span className="topo-card__latin">{node.latin}</span>
                  <strong>{node.title}</strong>
                  <p>{node.body}</p>
                </div>
                {index < topoItems.length - 1 ? (
                  <span className="topo-link" aria-hidden="true" />
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section id="crates-atlas" className="doc-section">
        <div className="crates-head">
          <div>
            <h2 className="doc-h2">24 个 crate，按层取用</h2>
            <p className="doc-p">
              所有 crate 同步发版。可以只依赖顶层的 <code>pingora</code>，也可以单独引入
              TLS、缓存、调度或观测模块。
            </p>
          </div>
        </div>

        <div className="crates-tools">
          <div className="crates-filters" role="group" aria-label="按层筛选">
            <button
              type="button"
              className={layer === "all" ? "is-active" : ""}
              aria-pressed={layer === "all"}
              onClick={() => setLayer("all")}
            >
              全部 <span>{crates.length}</span>
            </button>
            {crateLayers.map((item) => (
              <button
                key={item.id}
                type="button"
                className={layer === item.id ? "is-active" : ""}
                aria-pressed={layer === item.id}
                onClick={() => setLayer(item.id)}
              >
                {item.label} <span>{crates.filter((crate) => crate.layer === item.id).length}</span>
              </button>
            ))}
          </div>
          <label className="crates-search">
            <span className="sr-only">搜索 crate</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="筛选名称、职责或 feature…"
            />
          </label>
        </div>

        <div className="crates-count" aria-live="polite">
          显示 {filtered.length} / {crates.length} 个 crate
        </div>

        {filtered.length > 0 ? (
          <div className="crate-grid">
            {filtered.map((crate) => (
              <article className="crate-card" key={crate.name}>
                <div className="crate-card__top">
                  <span className="crate-card__layer">
                    {crateLayers.find((item) => item.id === crate.layer)?.label}
                  </span>
                  {crate.docs ? (
                    <a
                      className="crate-card__docs"
                      href={crate.docs}
                      target="_blank"
                      rel="noreferrer"
                    >
                      docs.rs
                      <ExternalIcon size={12} />
                    </a>
                  ) : null}
                </div>
                <h3>{crate.name}</h3>
                <strong className="crate-card__role">{crate.role}</strong>
                <p>{crate.summary}</p>
                {crate.spec ? <code className="crate-card__spec">{crate.spec}</code> : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="crates-empty">
            <p>没有匹配的 crate。</p>
            <button type="button" className="btn btn--sm btn--ghost" onClick={clear}>
              清除筛选
            </button>
          </div>
        )}
      </section>

      <section id="crates-feature" className="doc-section">
        <h2 className="doc-h2">按需启用 feature</h2>
        <p className="doc-p">
          <code>pingora</code> 通过 Cargo feature 把可选能力挂到统一入口上。只需要什么，就打开什么：
        </p>
        <div className="feature-table">
          {featureRows.map((row) => (
            <div key={row.name}>
              <code>{row.name}</code>
              <span>{row.desc}</span>
            </div>
          ))}
        </div>
        <pre className="feature-cargo" tabIndex={0} aria-label="Cargo.toml feature 示例">
          <code>{`[dependencies]\npingora = { version = "0.9", features = ["openssl", "lb", "proxy"] }`}</code>
        </pre>
      </section>
    </div>
  );
}
