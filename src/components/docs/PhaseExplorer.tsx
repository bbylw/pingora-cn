import { useState } from "react";
import { phaseCallbacks, phaseGroups, phases } from "../../data/phases";
import { CodeBlock } from "../CodeBlock";
import { renderInline } from "../../lib/inline";

const badgeLabel: Record<string, string> = {
  必选: "必须实现",
  可选: "可选钩子",
  feature: "特性开关",
  默认实现: "默认实现",
};

export function PhaseExplorer() {
  const [activeId, setActiveId] = useState("upstream_peer");
  const active = phases.find((phase) => phase.id === activeId) ?? phases[0];
  if (!active) return null;
  const activeIndex = phases.findIndex((phase) => phase.id === active.id);
  const no = String(activeIndex + 1).padStart(2, "0");

  return (
    <div className="phase-explorer" id="phase-explorer">
      <div className="phase-explorer__head">
        <div>
          <span className="mono-label">INTERACTIVE / 15 STAGES</span>
          <h2>
            点一个阶段，
            <br />
            看它握住什么。
          </h2>
        </div>
        <div className="phase-explorer__legend" aria-label="阶段标记说明">
          <span>
            <i data-badge="必选" />
            必须实现
          </span>
          <span>
            <i data-badge="可选" />
            可选钩子
          </span>
          <span>
            <i data-badge="feature" />
            特性开关
          </span>
          <span>
            <i data-badge="默认实现" />
            默认实现
          </span>
        </div>
      </div>

      <div className="phase-explorer__groups">
        {phaseGroups.map((group) => {
          const items = phases.filter((phase) => phase.group === group.id);
          return (
            <div className="pe-group" key={group.id}>
              <div className="pe-group__label">
                <strong>{group.label}</strong>
                <span>{group.latin}</span>
                <em>{group.note}</em>
              </div>
              <div className="pe-group__nodes">
                {items.map((phase) => {
                  const index = phases.findIndex((item) => item.id === phase.id);
                  const isActive = phase.id === active.id;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      className={`pe-node ${isActive ? "is-active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => setActiveId(phase.id)}
                    >
                      <span className="pe-node__no">{String(index + 1).padStart(2, "0")}</span>
                      <code>{phase.name}</code>
                      <i data-badge={phase.badge} aria-label={badgeLabel[phase.badge]} />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="pe-detail">
        <div className="pe-detail__main">
          <span className="mono-label">
            STAGE {no} / 15 · {badgeLabel[active.badge]}
          </span>
          <h3>{active.title}</h3>
          <code className="pe-detail__method">{active.name}</code>
          <p>{active.summary}</p>
          <ul>
            {active.points.map((point) => (
              <li key={point}>{renderInline(point)}</li>
            ))}
          </ul>
        </div>
        <div className="pe-detail__code">
          <CodeBlock code={active.code} lang="rust" label={active.name} compact />
        </div>
      </div>

      <div className="pe-callbacks">
        <span className="mono-label">CALLBACKS / 配套回调</span>
        <ul>
          {phaseCallbacks.map((callback) => (
            <li key={callback.name}>
              <code>{callback.name}</code>
              <span>{callback.desc}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
