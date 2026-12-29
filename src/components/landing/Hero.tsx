import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "../../lib/router";
import { copyText } from "../../lib/copy";
import { CheckIcon, CopyIcon } from "../ui/Icons";
import { FlowField, type FlowTelemetry } from "./FlowField";

const INSTALL = "cargo add pingora --features openssl,lb";

export function Hero() {
  const [healthCheck, setHealthCheck] = useState(true);
  const [keepAlive, setKeepAlive] = useState(true);
  const [http2, setHttp2] = useState(true);
  const [telemetry, setTelemetry] = useState<FlowTelemetry>({ routed: 0, ok: 0, failed: 0 });
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const handleTelemetry = useCallback((next: FlowTelemetry) => {
    setTelemetry(next);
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
    <section className="hero" id="top">
      <div className="hero__bg" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="kicker">
              <span className="pulse-dot" aria-hidden="true" />
              CLOUDFLARE OPEN SOURCE
              <span className="kicker__sep">/</span>
              RUST
              <span className="kicker__sep">/</span>
              v0.9.0
            </p>
            <h1 className="hero-title">
              <span>每秒四千万次，</span>
              <span>每一次都</span>
              <span className="hero-title__accent">听你的。</span>
            </h1>
            <p className="hero-lead">
              Pingora 是 Cloudflare 开源的 Rust 网络框架。把 TLS、选路、重试、连接池与零停机升级，
              收进十五个可以落笔的阶段里。
            </p>
            <div className="hero-actions">
              <Link className="btn btn--primary btn--lg" to="/docs/quick-start">
                开始构建
              </Link>
              <Link className="btn btn--ghost btn--lg" to="/docs">
                阅读文档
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
            <dl className="hero-facts">
              <div>
                <dt>40M+</dt>
                <dd>生产请求 / 秒</dd>
              </div>
              <div>
                <dt>15</dt>
                <dd>请求阶段</dd>
              </div>
              <div>
                <dt>24</dt>
                <dd>分层 crate</dd>
              </div>
              <div>
                <dt>4</dt>
                <dd>TLS 后端</dd>
              </div>
            </dl>
          </div>

          <div className="hero-stage">
            <div className="hero-stage__bar">
              <span className="hero-stage__title">
                <span
                  className={`live-dot ${healthCheck ? "" : "live-dot--warn"}`}
                  aria-hidden="true"
                />
                流量模型
                <em>示意</em>
              </span>
              <span className={`hero-stage__state ${healthCheck ? "is-ok" : "is-warn"}`}>
                {healthCheck ? "HEALTHY" : "NO HEALTH CHECK"}
              </span>
            </div>
            <div className="hero-stage__canvas">
              <FlowField
                healthCheck={healthCheck}
                keepAlive={keepAlive}
                http2={http2}
                onTelemetry={handleTelemetry}
              />
            </div>
            <div className="hero-stage__controls">
              <div className="flow-switches" role="group" aria-label="流量模型开关">
                <Switch
                  checked={healthCheck}
                  onChange={() => setHealthCheck((value) => !value)}
                  label="健康检查"
                />
                <Switch
                  checked={keepAlive}
                  onChange={() => setKeepAlive((value) => !value)}
                  label="连接复用"
                />
                <Switch
                  checked={http2}
                  onChange={() => setHttp2((value) => !value)}
                  label="HTTP/2"
                />
              </div>
              <div className="flow-telemetry" aria-live="off">
                <span>
                  <i aria-hidden="true" />
                  已路由 <b>{telemetry.routed}</b>
                </span>
                <span className="is-ok">
                  成功 <b>{telemetry.ok}</b>
                </span>
                <span className={telemetry.failed > 0 ? "is-bad" : ""}>
                  502 <b>{telemetry.failed}</b>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`flow-switch ${checked ? "is-on" : ""}`}
      onClick={onChange}
    >
      <span className="flow-switch__dot" aria-hidden="true" />
      {label}
    </button>
  );
}
