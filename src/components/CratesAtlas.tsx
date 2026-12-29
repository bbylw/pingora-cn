import { useState } from "react";
import { crateLayers, crates, topology, type CrateLayer } from "../data/crates";
import { CodeBlock } from "./CodeBlock";
import { SectionHeader } from "./Section";

type Filter = "all" | CrateLayer;

const layerLabel = (id: CrateLayer) => crateLayers.find((layer) => layer.id === id)?.label ?? id;

const topologyList = [topology.server, topology.service, topology.proxy, topology.peer];

export function CratesAtlas() {
  const [filter, setFilter] = useState<Filter>("all");
  const list = filter === "all" ? crates : crates.filter((crate) => crate.layer === filter);

  return (
    <section className="section atlas" id="crates">
      <div className="container">
        <SectionHeader
          index="04"
          latin="CRATE ATLAS"
          title={
            <>
              二十四块积木，
              <span className="serif-em">同一条</span>
              版本线
            </>
          }
          lede="工作区里的 24 个 crate 全部以 0.9.0 发布。它们不是零散的工具箱，而是一套分层清晰的地基：按职责筛选，找到你要改的那一块。"
        />

        <div className="atlas__layout">
          <aside className="atlas__side">
            <div
              className="atlas__filters"
              role="tablist"
              aria-label="按层筛选 crate"
              aria-orientation="vertical"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filter === "all"}
                className={filter === "all" ? "is-active" : ""}
                onClick={() => setFilter("all")}
              >
                <span>全部</span>
                <span className="atlas__filter-count">{crates.length}</span>
              </button>
              {crateLayers.map((layer) => {
                const count = crates.filter((crate) => crate.layer === layer.id).length;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === layer.id}
                    className={filter === layer.id ? "is-active" : ""}
                    onClick={() => setFilter(layer.id)}
                  >
                    <span>{layer.label}</span>
                    <span className="atlas__filter-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="atlas__topology">
              <p className="mono-label">四层心智模型</p>
              <ol>
                {topologyList.map((item, index) => (
                  <li key={item.title}>
                    <span className="atlas__topo-no">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="atlas__topo-title">
                        {item.title}
                        <span>{item.latin}</span>
                      </p>
                      <p className="atlas__topo-body">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          <div className="atlas__main">
            <div className="atlas__meta-row">
              <span>
                {filter === "all" ? "ALL LAYERS" : crateLayers.find((l) => l.id === filter)?.latin}
              </span>
              <span>{String(list.length).padStart(2, "0")} CRATES · v0.9.0</span>
            </div>

            <ol className="crate-list">
              {list.map((crate) => {
                const globalIndex = crates.indexOf(crate) + 1;
                return (
                  <li className="crate-row" key={crate.name}>
                    <span className="crate-row__index">{String(globalIndex).padStart(2, "0")}</span>
                    <div className="crate-row__main">
                      <div className="crate-row__head">
                        <code className="crate-row__name">{crate.name}</code>
                        <span className="crate-row__role">{crate.role}</span>
                      </div>
                      <p className="crate-row__summary">{crate.summary}</p>
                      {crate.spec ? <p className="crate-row__spec">{crate.spec}</p> : null}
                    </div>
                    <span className="crate-row__layer">{layerLabel(crate.layer)}</span>
                    <a
                      className="crate-row__link"
                      href={crate.docs ?? `https://docs.rs/${crate.name}`}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      docs.rs
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="atlas__install">
          <div>
            <p className="mono-label">安装入口</p>
            <p className="atlas__install-copy">
              需要哪些能力，就在 feature 里点名。最常用的组合是 <code>openssl</code> 加{" "}
              <code>lb</code>；<code>proxy</code>、<code>cache</code>、<code>sentry</code> 与
              <code>upstream_modules</code> 按需开启。
            </p>
          </div>
          <CodeBlock
            compact
            lang="toml"
            label="Cargo.toml"
            code={`[dependencies]\npingora = { version = "0.9.0", features = ["openssl", "lb"] }`}
          />
        </div>
      </div>
    </section>
  );
}
