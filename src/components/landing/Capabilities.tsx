import { useEffect, useRef, useState } from "react";
import { Link } from "../../lib/router";
import { crates, crateLayers, type CrateLayer } from "../../data/crates";
import { phases } from "../../data/phases";
import { useReducedMotion } from "../../lib/hooks";
import { renderInline } from "../../lib/inline";

const tlsBackends = [
  {
    id: "openssl",
    name: "OpenSSL",
    tag: "默认后端",
    desc: "最常用的默认选择，沿用成熟的 OpenSSL 生态与证书校验路径。",
    meta: ["feature: openssl", "默认启用", "通用场景"],
  },
  {
    id: "boringssl",
    name: "BoringSSL",
    tag: "边缘同款",
    desc: "Cloudflare 边缘网络长期使用的 TLS 实现；0.9.0 已适配 boring-rs 5.x。",
    meta: ["feature: boringssl", "boring-rs 5.x", "生产验证"],
  },
  {
    id: "s2n",
    name: "s2n-tls",
    tag: "AWS 开源",
    desc: "来自 AWS 的精简 TLS 实现，可按需替换 OpenSSL 路径。",
    meta: ["feature: s2n", "轻量实现", "按需启用"],
  },
  {
    id: "rustls",
    name: "rustls",
    tag: "实验性",
    desc: "纯 Rust 的 TLS 栈，不依赖 C 库；目前仍是实验性支持。",
    meta: ["feature: rustls", "纯 Rust", "实验性"],
  },
];

const upgradeSteps = ["新进程启动并读取配置", "接管监听套接字", "旧进程停止接收并排空连接"];

function PhaseMini() {
  const [activeId, setActiveId] = useState("upstream_peer");
  const active = phases.find((phase) => phase.id === activeId) ?? phases[0];
  if (!active) return null;
  const activeIndex = phases.findIndex((phase) => phase.id === active.id);
  const no = String(activeIndex + 1).padStart(2, "0");
  const signature = active.code.split("\n").slice(0, 5).join("\n");

  return (
    <div className="phase-mini">
      <div className="phase-mini__rail" role="group" aria-label="十五个请求阶段">
        {phases.map((phase, index) => (
          <button
            key={phase.id}
            type="button"
            className={`phase-mini__node ${phase.id === active.id ? "is-active" : ""}`}
            aria-label={`${String(index + 1).padStart(2, "0")} ${phase.name}`}
            aria-pressed={phase.id === active.id}
            title={phase.name}
            onClick={() => setActiveId(phase.id)}
          >
            {String(index + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
      <div className="phase-mini__detail">
        <div className="phase-mini__copy">
          <span className="mono-label">
            {no} / 15 · {active.badge}
          </span>
          <h3>{active.title}</h3>
          <p>{active.summary}</p>
          {active.points[0] ? (
            <p className="phase-mini__point">{renderInline(active.points[0])}</p>
          ) : null}
        </div>
        <pre className="phase-mini__code" tabIndex={0} aria-label={`${active.name} 签名`}>
          <code>{signature}</code>
        </pre>
      </div>
    </div>
  );
}

function TlsSwitch() {
  const [activeId, setActiveId] = useState("openssl");
  const active = tlsBackends.find((item) => item.id === activeId) ?? tlsBackends[0];
  if (!active) return null;

  return (
    <div className="tls-switch">
      <div className="tls-switch__tabs" role="tablist" aria-label="TLS 后端">
        {tlsBackends.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === active.id}
            className={item.id === active.id ? "is-active" : ""}
            onClick={() => setActiveId(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="tls-switch__panel" role="tabpanel" key={active.id}>
        <div className="tls-switch__head">
          <strong>{active.name}</strong>
          <span>{active.tag}</span>
        </div>
        <p>{active.desc}</p>
        <div className="tls-switch__meta">
          {active.meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function UpgradeDemo() {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const run = () => {
    clearTimers();
    if (reduced) {
      setStage(4);
      return;
    }
    setStage(1);
    timers.current = [
      window.setTimeout(() => setStage(2), 620),
      window.setTimeout(() => setStage(3), 1240),
      window.setTimeout(() => setStage(4), 2050),
    ];
  };

  const running = stage > 0 && stage < 4;

  return (
    <div className={`ug ${stage === 4 ? "is-done" : ""}`}>
      <div className="ug__procs">
        <div
          className={`ug-proc ug-proc--old ${stage >= 3 ? "is-draining" : ""} ${stage === 4 ? "is-gone" : ""}`}
        >
          <div className="ug-proc__top">
            <span className="ug-proc__name">old · pid 4120</span>
            <span className="ug-proc__state">
              {stage === 4 ? "已退出" : stage === 3 ? "排空中" : "服务中"}
            </span>
          </div>
          <div className="ug-proc__bar" aria-hidden="true">
            <i style={{ width: stage >= 3 ? "34%" : "100%" }} />
          </div>
        </div>
        <div className={`ug-proc ug-proc--new ${stage === 0 ? "is-idle" : "is-live"}`}>
          <div className="ug-proc__top">
            <span className="ug-proc__name">new · pid 4288</span>
            <span className="ug-proc__state">
              {stage === 0
                ? "待启动"
                : stage === 1
                  ? "启动中"
                  : stage === 2
                    ? "接管监听"
                    : "服务中"}
            </span>
          </div>
          <div className="ug-proc__bar" aria-hidden="true">
            <i style={{ width: stage === 0 ? "0%" : stage === 1 ? "38%" : "100%" }} />
          </div>
        </div>
      </div>

      <div className="ug__socket">
        <span className="ug__socket-label">LISTEN 0.0.0.0:6188</span>
        <span className={`ug__socket-hand ${stage === 2 || stage === 3 ? "is-hand" : ""}`}>
          {stage >= 2 ? "已移交" : "旧进程持有"}
        </span>
      </div>

      <ol className="ug__steps">
        {upgradeSteps.map((label, index) => {
          const step = index + 1;
          const state = stage > step ? "done" : stage === step ? "now" : "wait";
          return (
            <li key={label} data-state={state}>
              <i aria-hidden="true">{state === "done" ? "✓" : step}</i>
              <span>{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="ug__foot">
        <div className="ug__downtime">
          <span>停机时间</span>
          <strong>{stage === 4 ? "0 ms" : "—"}</strong>
        </div>
        <button type="button" className="btn btn--sm btn--primary" onClick={run} disabled={running}>
          {running ? "升级进行中" : stage === 4 ? "再演一次" : "执行平滑升级"}
        </button>
      </div>
    </div>
  );
}

function CratesMini() {
  const [layer, setLayer] = useState<CrateLayer | "all">("all");
  const visible = layer === "all" ? crates : crates.filter((crate) => crate.layer === layer);
  const activeLayer = crateLayers.find((item) => item.id === layer);

  return (
    <div className="crates-mini">
      <div className="crates-mini__filters" role="group" aria-label="按层筛选 crate">
        <button
          type="button"
          className={layer === "all" ? "is-active" : ""}
          aria-pressed={layer === "all"}
          onClick={() => setLayer("all")}
        >
          全部 <span>24</span>
        </button>
        {crateLayers.map((item) => {
          const count = crates.filter((crate) => crate.layer === item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              className={layer === item.id ? "is-active" : ""}
              aria-pressed={layer === item.id}
              onClick={() => setLayer(item.id)}
            >
              {item.label} <span>{count}</span>
            </button>
          );
        })}
      </div>
      <div className="crates-mini__pool" aria-live="polite">
        {visible.map((crate) => (
          <span key={crate.name} className={`crate-pill ${layer !== "all" ? "is-lit" : ""}`}>
            {crate.name}
          </span>
        ))}
      </div>
      <p className="crates-mini__note">
        {activeLayer
          ? `${activeLayer.label}层 · ${activeLayer.latin} · ${visible.length} 个 crate`
          : "24 个 crate 共享同一条版本线：从入口到 TLS、调度、缓存与观测，按需引入。"}
      </p>
    </div>
  );
}

export function Capabilities() {
  return (
    <section className="section caps" id="capabilities">
      <div className="container">
        <div className="sec-head">
          <div className="sec-head__meta">
            <span className="sec-no">01</span>
            <span className="sec-kicker">CAPABILITIES</span>
          </div>
          <div className="sec-head__main">
            <h2>
              把代理拆开，
              <br />
              <span className="accent">每一层</span>都能落笔。
            </h2>
            <p>
              不是写死的黑盒，而是可以逐层替换、逐钩子编程的网络系统。四个切面，看清 Pingora
              的工作方式。
            </p>
          </div>
        </div>

        <div className="bento">
          <article className="bento-card bento-card--lifecycle">
            <header className="bento-card__head">
              <span className="mono-label">01 / LIFECYCLE</span>
              <span className="bento-card__tag">15 个钩子</span>
            </header>
            <div className="bento-card__intro">
              <h3>
                十五个阶段，
                <br />
                处处都能落笔。
              </h3>
              <p>
                从读到请求头到写完最后一行日志，每个节点都有对应的钩子。点选任意编号，看看它会拿到什么、能做什么。
              </p>
            </div>
            <PhaseMini />
            <footer className="bento-card__foot">
              <Link className="text-link" to="/docs/lifecycle">
                查看完整生命周期
              </Link>
            </footer>
          </article>

          <article className="bento-card bento-card--tls">
            <header className="bento-card__head">
              <span className="mono-label">02 / TLS</span>
              <span className="bento-card__tag">一个 feature 切换</span>
            </header>
            <div className="bento-card__intro">
              <h3>
                四种 TLS 后端，
                <br />
                同一套 API。
              </h3>
              <p>按部署环境选实现，代理代码几乎不需要改动。</p>
            </div>
            <TlsSwitch />
            <footer className="bento-card__foot">
              <Link className="text-link" to="/docs/peer">
                了解 HttpPeer 与 TLS
              </Link>
            </footer>
          </article>

          <article className="bento-card bento-card--upgrade">
            <header className="bento-card__head">
              <span className="mono-label">03 / UPGRADE</span>
              <span className="bento-card__tag">零停机</span>
            </header>
            <div className="bento-card__intro">
              <h3>
                升级不必重启，
                <br />
                旧连接优雅退场。
              </h3>
              <p>新进程接过监听套接字，旧进程排空存量请求后退出。点一下，看整条链路。</p>
            </div>
            <UpgradeDemo />
            <footer className="bento-card__foot">
              <Link className="text-link" to="/docs/operations">
                阅读启动、停止与升级
              </Link>
            </footer>
          </article>

          <article className="bento-card bento-card--crates">
            <header className="bento-card__head">
              <span className="mono-label">04 / CRATES</span>
              <span className="bento-card__tag">24 个 crate</span>
            </header>
            <div className="bento-card__intro">
              <h3>
                一块块拼起来，
                <br />
                也可以只引入一个。
              </h3>
              <p>从统一入口到调度、缓存与观测，按层挑选需要的积木。</p>
            </div>
            <CratesMini />
            <footer className="bento-card__foot">
              <Link className="text-link" to="/docs/crates">
                打开 crate 图谱
              </Link>
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}
