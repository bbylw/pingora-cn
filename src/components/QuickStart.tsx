import { useRef, useState, type KeyboardEvent } from "react";
import { quickExtras, quickSteps, quickTabs, systemFacts } from "../data/quickstart";
import { CodeBlock } from "./CodeBlock";
import { Reveal, SectionHeader } from "./Section";

export function QuickStart() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = quickTabs[activeIndex] ?? quickTabs[0]!;

  const focusTab = (index: number) => {
    const next = (index + quickTabs.length) % quickTabs.length;
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusTab(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusTab(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusTab(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusTab(quickTabs.length - 1);
    }
  };

  return (
    <section className="section quickstart" id="start">
      <div className="container">
        <SectionHeader
          index="05"
          latin="QUICK START"
          title={
            <>
              四步，搭起一个<span className="serif-em">负载均衡器</span>
            </>
          }
          lede="一个 Cargo 项目、两个依赖、一个实现了 ProxyHttp 的结构体，就能得到一个在两个后端之间轮询的 HTTPS 代理——再把健康检查与平滑升级接上，它已经可以上岗。"
        />

        <div className="qs">
          <ol className="qs__steps">
            {quickSteps.map((step, index) => (
              <Reveal as="li" key={step.no} className="qs-step" delay={index * 70}>
                <span className="qs-step__no">{step.no}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <div className="qs__code">
            <div className="qs__tabs" role="tablist" aria-label="快速开始文件">
              {quickTabs.map((tab, index) => (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`qs-tab-${tab.id}`}
                  aria-selected={index === activeIndex}
                  aria-controls="qs-panel"
                  tabIndex={index === activeIndex ? 0 : -1}
                  className={index === activeIndex ? "is-active" : ""}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div
              id="qs-panel"
              role="tabpanel"
              aria-labelledby={`qs-tab-${active.id}`}
              key={active.id}
            >
              <p className="qs__tab-hint">{active.hint}</p>
              <CodeBlock code={active.code} lang={active.lang} label={active.label} />
            </div>
          </div>
        </div>

        <div className="qs__extras">
          {quickExtras.map((extra, index) => (
            <Reveal key={extra.title} className="qs-extra" delay={index * 90}>
              <h3>{extra.title}</h3>
              <p>{extra.body}</p>
              <CodeBlock
                code={extra.code}
                lang={index === 0 ? "rust" : "shell"}
                label={index === 0 ? "Rust" : "终端"}
                compact
              />
            </Reveal>
          ))}
        </div>

        <Reveal className="qs__requirements">
          <p className="mono-label">运行环境</p>
          <dl>
            {systemFacts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
