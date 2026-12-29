import { useRef, useState, type KeyboardEvent } from "react";
import { phaseCallbacks, phaseGroups, phases } from "../data/phases";
import { CodeBlock } from "./CodeBlock";
import { SectionHeader } from "./Section";

const badgeClass: Record<string, string> = {
  必选: "badge--required",
  可选: "badge--optional",
  feature: "badge--feature",
  默认实现: "badge--default",
};

export function PhaseExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const active = phases[activeIndex] ?? phases[0]!;
  const activeGroup = phaseGroups.find((group) => group.id === active.group);

  const focusPhase = (index: number) => {
    const next = (index + phases.length) % phases.length;
    setActiveIndex(next);
    const id = phases[next]!.id;
    tabRefs.current[id]?.focus();
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        event.preventDefault();
        focusPhase(index + 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        event.preventDefault();
        focusPhase(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusPhase(0);
        break;
      case "End":
        event.preventDefault();
        focusPhase(phases.length - 1);
        break;
      default:
        break;
    }
  };

  const selectByIndex = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <section className="section phases" id="phases">
      <div className="container">
        <SectionHeader
          index="02"
          latin="REQUEST LIFECYCLE"
          title={
            <>
              一次请求，
              <span className="serif-em">十五个</span>
              可以落笔的瞬间
            </>
          }
          lede="请求从读到客户端请求头开始，到响应写完、连接归还结束。Pingora 把整条路径拆成清晰的阶段与过滤器：你可以只实现一个，也可以在每个转折处写下自己的规则。"
        />

        <div className="phase-ribbon" aria-hidden="true">
          {phaseGroups.map((group) => (
            <div key={group.id} className={`phase-ribbon__group phase-ribbon__group--${group.id}`}>
              <div className="phase-ribbon__head">
                <span className="phase-ribbon__label">{group.label}</span>
                <span className="phase-ribbon__latin">{group.latin}</span>
              </div>
              <div className="phase-ribbon__track">
                {phases
                  .map((phase, index) => ({ phase, index }))
                  .filter(({ phase }) => phase.group === group.id)
                  .map(({ phase, index }) => (
                    <button
                      key={phase.id}
                      type="button"
                      tabIndex={-1}
                      className={`phase-node ${index === activeIndex ? "is-active" : ""}`}
                      onClick={() => selectByIndex(index)}
                      title={phase.name}
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    </button>
                  ))}
              </div>
              <p className="phase-ribbon__note">{group.note}</p>
            </div>
          ))}
        </div>

        <div className="phase-work">
          <div className="phase-list-wrap">
            <p className="mono-label phase-list__label">全部阶段 · 15</p>
            <div
              className="phase-list"
              role="tablist"
              aria-label="代理阶段"
              aria-orientation="vertical"
            >
              {phases.map((phase, index) => {
                const selected = index === activeIndex;
                return (
                  <button
                    key={phase.id}
                    ref={(node) => {
                      tabRefs.current[phase.id] = node;
                    }}
                    id={`phase-tab-${phase.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls="phase-panel"
                    tabIndex={selected ? 0 : -1}
                    className={`phase-item ${selected ? "is-active" : ""}`}
                    onClick={() => setActiveIndex(index)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                  >
                    <span className="phase-item__no">{String(index + 1).padStart(2, "0")}</span>
                    <span className="phase-item__text">
                      <span className="phase-item__zh">{phase.title}</span>
                      <span className="phase-item__name">{phase.name}</span>
                    </span>
                    <span className={`badge ${badgeClass[phase.badge] ?? ""}`}>{phase.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="phase-detail"
            id="phase-panel"
            role="tabpanel"
            aria-labelledby={`phase-tab-${active.id}`}
            tabIndex={0}
          >
            <div className="phase-detail__inner" key={active.id}>
              <div className="phase-detail__meta">
                <span>
                  PHASE {String(activeIndex + 1).padStart(2, "0")} / {phases.length}
                </span>
                <span className="phase-detail__meta-group">
                  {activeGroup?.label} · {activeGroup?.latin}
                </span>
              </div>

              <h3 className="phase-detail__title">{active.title}</h3>
              <p className="phase-detail__sig">
                <code>{active.name}</code>
                <span className={`badge ${badgeClass[active.badge] ?? ""}`}>{active.badge}</span>
              </p>
              <p className="phase-detail__summary">{active.summary}</p>

              <div className="phase-detail__points">
                <p className="mono-label">要点</p>
                <ul>
                  {active.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              <CodeBlock code={active.code} lang="rust" label={`${active.name}()`} compact />
            </div>
          </div>
        </div>

        <div className="phase-callbacks">
          <p className="mono-label">同样常用的回调（不是阶段）</p>
          <ul>
            {phaseCallbacks.map((item) => (
              <li key={item.name}>
                <code>{item.name}</code>
                <span>{item.desc}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
