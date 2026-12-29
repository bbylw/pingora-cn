import { useState } from "react";
import { getDocBySlug, quickExtras, quickSteps, quickTabs, systemFacts } from "../../data/docs";
import { renderInline } from "../../lib/inline";
import { CodeBlock } from "../CodeBlock";
import { DocHeader } from "./DocHeader";

export function QuickStart() {
  const doc = getDocBySlug("quick-start");
  const [activeId, setActiveId] = useState(quickTabs[0]?.id ?? "main");
  const activeTab = quickTabs.find((tab) => tab.id === activeId) ?? quickTabs[0];

  if (!doc || !activeTab) return null;

  return (
    <article className="doc-page">
      <DocHeader doc={doc} />

      <section className="doc-section" id="qs-files">
        <h2 className="doc-h2">四个文件，先跑起来</h2>
        <p className="doc-p">
          这个最小示例实现了一个轮询负载均衡器：后端是 <code>1.1.1.1:443</code>、
          <code>1.0.0.1:443</code> 与一个故意不可达的 <code>127.0.0.1:343</code>
          ，由健康检查负责把它跳过。切换左侧文件查看完整内容。
        </p>
        <div className="qs-files">
          <div
            className="qs-tabs"
            role="tablist"
            aria-label="快速开始文件"
            aria-orientation="vertical"
          >
            {quickTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`qs-tab-${tab.id}`}
                aria-selected={tab.id === activeTab.id}
                aria-controls="qs-code-panel"
                className={tab.id === activeTab.id ? "is-active" : ""}
                onClick={() => setActiveId(tab.id)}
              >
                <span className="qs-tab__label">{tab.label}</span>
                <span className="qs-tab__hint">{tab.hint}</span>
              </button>
            ))}
          </div>
          <div
            className="qs-code"
            id="qs-code-panel"
            role="tabpanel"
            aria-labelledby={`qs-tab-${activeTab.id}`}
          >
            <CodeBlock code={activeTab.code} lang={activeTab.lang} label={activeTab.label} />
          </div>
        </div>
      </section>

      <section className="doc-section" id="qs-steps">
        <h2 className="doc-h2">四步跑通</h2>
        <ol className="qs-steps">
          {quickSteps.map((step) => (
            <li key={step.no}>
              <span className="qs-step__no">{step.no}</span>
              <h3>{step.title}</h3>
              <p>{renderInline(step.body)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="doc-section" id="qs-extras">
        <h2 className="doc-h2">改连自己的后端，再放到后台</h2>
        <div className="qs-extras">
          {quickExtras.map((item, index) => (
            <div className="qs-extra" key={item.title}>
              <h3>{item.title}</h3>
              <p>{renderInline(item.body)}</p>
              <CodeBlock
                code={item.code}
                lang={index === 1 ? "shell" : "rust"}
                label={index === 1 ? "终端" : "upstream_peer"}
                compact
              />
            </div>
          ))}
        </div>

        <h3 className="doc-h3">系统要求</h3>
        <dl className="qs-facts">
          {systemFacts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}
