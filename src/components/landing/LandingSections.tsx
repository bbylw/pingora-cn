import { useEffect, useRef, useState } from "react";
import { searchShortcut } from "../../lib/platform";
import { Link } from "../../lib/router";
import { copyText } from "../../lib/copy";
import { phases } from "../../data/phases";
import { releaseZeroNine } from "../../data/releases";
import { CheckIcon, CopyIcon, GitHubIcon } from "../ui/Icons";

const previewLinks = [
  {
    no: "01",
    title: "快速开始",
    desc: "从空项目到带健康检查的轮询代理",
    to: "/docs/quick-start",
    time: "6 MIN",
  },
  {
    no: "02",
    title: "请求生命周期",
    desc: "十五个阶段的顺序、签名与用途",
    to: "/docs/lifecycle",
    time: "8 MIN",
  },
  {
    no: "03",
    title: "负载均衡与故障转移",
    desc: "健康检查、重试与错误接住方式",
    to: "/docs/failover",
    time: "5 MIN",
  },
  {
    no: "04",
    title: "连接池与连接复用",
    desc: "0.9.0 的分片存储与全局 LRU",
    to: "/docs/pooling",
    time: "3 MIN",
  },
  {
    no: "05",
    title: "启动、停止与平滑升级",
    desc: "排空连接、移交套接字与 systemd",
    to: "/docs/operations",
    time: "6 MIN",
  },
];

export function DocsPreview() {
  return (
    <section className="section docs-preview" id="docs">
      <div className="container docs-preview__grid">
        <div className="docs-preview__copy">
          <div className="sec-head__meta">
            <span className="sec-no">03</span>
            <span className="sec-kicker">FIELD MANUAL</span>
          </div>
          <h2 className="docs-preview__title">
            一份能直接用的
            <br />
            <span className="accent">工程手册</span>。
          </h2>
          <p className="docs-preview__lead">
            没有空话。每一章都配着可运行的代码、方法签名与边界说明；还能直接在文档里演练故障转移、按层筛选
            24 个 crate，或切换成暖纸阅读模式。
          </p>
          <div className="docs-links">
            {previewLinks.map((item) => (
              <Link className="doc-link" to={item.to} key={item.to}>
                <span className="doc-link__no">{item.no}</span>
                <span className="doc-link__body">
                  <strong>{item.title}</strong>
                  <em>{item.desc}</em>
                </span>
                <span className="doc-link__time">{item.time}</span>
              </Link>
            ))}
          </div>
          <Link className="btn btn--primary" to="/docs">
            浏览全部文档
          </Link>
        </div>

        <div className="docs-preview__visual" aria-hidden="true">
          <div className="doc-window__paper" />
          <div className="doc-window">
            <div className="doc-window__bar">
              <span className="doc-window__brand">
                <i />
                PINGORA / DOCS
              </span>
              <span className="doc-window__search">
                搜索章节、阶段、crate…
                <kbd>{searchShortcut}</kbd>
              </span>
              <span className="doc-window__pill">v0.9.0</span>
            </div>
            <div className="doc-window__body">
              <aside className="doc-window__side">
                <span className="dw-group">起步</span>
                <span>快速开始</span>
                <span className="dw-group">核心概念</span>
                <span>编程模型</span>
                <span className="is-active">请求生命周期</span>
                <span>TLS 与后端 Peer</span>
                <span>请求上下文 CTX</span>
                <span>错误处理</span>
                <span className="dw-group">进阶指南</span>
                <span>负载均衡与故障转移</span>
                <span>连接池与复用</span>
                <span>启动、停止与升级</span>
                <span className="dw-group">参考</span>
                <span>Crate 图谱</span>
                <span>版本记录</span>
              </aside>
              <div className="doc-window__main">
                <span className="dw-crumb">核心概念 / 03</span>
                <strong className="dw-title">请求穿过十五个阶段</strong>
                <p>
                  所有阶段共享同一个请求级 CTX。当某个阶段返回 Err，fail_to_proxy()
                  会被调用，请求随之终止。
                </p>
                <div className="dw-rail">
                  {phases.map((phase, index) => (
                    <i
                      key={phase.id}
                      className={index === 4 ? "is-active" : ""}
                      style={{ animationDelay: `${index * 60}ms` }}
                    />
                  ))}
                </div>
                <div className="dw-code">
                  <span>upstream_peer · 必须实现</span>
                  <code>
                    <b>async fn</b> upstream_peer(&amp;self, ...) -&gt;
                    Result&lt;Box&lt;HttpPeer&gt;&gt;
                  </code>
                </div>
                <div className="dw-lines">
                  <i style={{ width: "92%" }} />
                  <i style={{ width: "78%" }} />
                  <i style={{ width: "86%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ReleaseBand() {
  return (
    <section className="release-band" id="releases">
      <div className="container release-band__inner">
        <div className="release-band__meta">
          <span className="sec-kicker">04 / RELEASES</span>
          <span className="release-band__version">v{releaseZeroNine.version}</span>
          <span className="release-band__date">{releaseZeroNine.date}</span>
        </div>
        <div className="release-band__main">
          <h2>连接池重写，源站模块系统登场。</h2>
          <p>
            分片存储与全局 LRU、upstream module、HTTP 成帧加固、独立 Prometheus
            crate，以及更稳的关停升级链路。
          </p>
        </div>
        <div className="release-band__counts">
          {releaseZeroNine.counts.map((item) => (
            <div key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
        <Link className="btn btn--ghost release-band__link" to="/docs/releases">
          查看版本记录
        </Link>
      </div>
    </section>
  );
}

const INSTALL = "cargo add pingora --features openssl,lb";

export function CtaSection() {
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
    <section className="cta">
      <div className="cta__glow" aria-hidden="true" />
      <div className="container cta__inner">
        <p className="kicker">
          <span className="pulse-dot" aria-hidden="true" />
          START BUILDING
        </p>
        <h2 className="cta__title">
          写下一个
          <br />
          <span className="accent">每秒千万级</span>的代理。
        </h2>
        <p className="cta__lead">
          不必从零发明连接池、TLS 与优雅退出。先让一个服务跑起来，再把每一层改成你的样子。
        </p>
        <div className="hero-actions cta__actions">
          <Link className="btn btn--primary btn--lg" to="/docs/quick-start">
            开始构建
          </Link>
          <a
            className="btn btn--ghost btn--lg"
            href="https://github.com/cloudflare/pingora"
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon size={17} />
            在 GitHub 查看
          </a>
        </div>
        <div className="install-line install-line--cta">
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
      </div>
      <div className="cta__word" aria-hidden="true">
        PINGORA
      </div>
    </section>
  );
}
