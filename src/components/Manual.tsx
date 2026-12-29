import { useRef, useState } from "react";
import { chapters } from "../data/manual";
import { useReducedMotion } from "../lib/hooks";
import { renderInline } from "../lib/inline";
import { CodeBlock, type CodeLang } from "./CodeBlock";
import { SectionHeader } from "./Section";

export function Manual() {
  const [activeId, setActiveId] = useState(chapters[0]!.id);
  const reduced = useReducedMotion();
  const readerRef = useRef<HTMLElement | null>(null);
  const active = chapters.find((chapter) => chapter.id === activeId) ?? chapters[0]!;
  const activeIndex = chapters.indexOf(active);

  const selectChapter = (id: string) => {
    setActiveId(id);
    window.requestAnimationFrame(() => {
      const node = readerRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (rect.top < 72 || rect.top > window.innerHeight * 0.6) {
        node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    });
  };

  const go = (delta: number) => {
    const next = chapters[(activeIndex + delta + chapters.length) % chapters.length]!;
    selectChapter(next.id);
  };

  return (
    <section className="section manual" id="manual">
      <div className="container">
        <SectionHeader
          index="06"
          latin="FIELD MANUAL"
          title={
            <>
              随身手册：从<span className="serif-em">生命周期</span>到上线
            </>
          }
          lede="十一个章节，按主题整理自项目文档。先把模型看清，再逐步处理连接、失败、状态、错误与运行；左侧任意一章都能直接跳读。"
        />

        <div className="manual__layout">
          <aside className="manual__toc">
            <div className="manual__toc-head">
              <span className="mono-label">章节目录</span>
              <span className="manual__toc-count">
                {String(activeIndex + 1).padStart(2, "0")} / {chapters.length}
              </span>
            </div>
            <nav aria-label="手册章节目录">
              <ol>
                {chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      className={chapter.id === active.id ? "is-active" : ""}
                      aria-current={chapter.id === active.id ? "true" : undefined}
                      onClick={() => selectChapter(chapter.id)}
                    >
                      <span className="manual__toc-no">{chapter.no}</span>
                      <span className="manual__toc-title">{chapter.title}</span>
                      <span className="manual__toc-min">{chapter.minutes}′</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            <p className="manual__toc-foot">
              内容依据项目 <code>docs/user_guide</code> 与 <code>CHANGELOG</code> 整理，对应 0.9.0。
            </p>
          </aside>

          <article className="manual__reader" ref={readerRef} aria-live="polite">
            <header className="manual__reader-head">
              <div className="manual__reader-meta">
                <span>CHAPTER {active.no}</span>
                <span>{active.latin}</span>
                <span>{active.minutes} 分钟</span>
              </div>
              <h3>{active.title}</h3>
              <p className="manual__lede">{active.lede}</p>
            </header>

            <div className="manual__body" key={active.id}>
              {active.blocks.map((block, index) => {
                switch (block.t) {
                  case "p":
                    return (
                      <p key={index} className="manual__p">
                        {renderInline(block.text)}
                      </p>
                    );
                  case "h":
                    return (
                      <h4 key={index} className="manual__h">
                        {block.text}
                      </h4>
                    );
                  case "list":
                    return (
                      <ul key={index} className="manual__list">
                        {block.items.map((item) => (
                          <li key={item}>{renderInline(item)}</li>
                        ))}
                      </ul>
                    );
                  case "code":
                    return (
                      <CodeBlock
                        key={index}
                        code={block.code}
                        lang={block.lang as CodeLang}
                        label={block.label}
                        compact
                      />
                    );
                  case "table":
                    return (
                      <div key={index} className="manual__table-wrap" tabIndex={0}>
                        <table className="manual__table">
                          <thead>
                            <tr>
                              {block.head.map((cell) => (
                                <th key={cell} scope="col">
                                  {cell}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {block.rows.map((row) => (
                              <tr key={row.join("|")}>
                                {row.map((cell) => (
                                  <td key={cell}>{renderInline(cell)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  case "note":
                    return (
                      <aside key={index} className="manual__note">
                        <span className="manual__note-title">{block.title}</span>
                        <p>{renderInline(block.text)}</p>
                      </aside>
                    );
                  default:
                    return null;
                }
              })}
            </div>

            <footer className="manual__pager">
              <button type="button" onClick={() => go(-1)}>
                <span className="mono-label">上一章</span>
                <span>
                  {chapters[(activeIndex - 1 + chapters.length) % chapters.length]!.title}
                </span>
              </button>
              <button type="button" className="manual__pager-next" onClick={() => go(1)}>
                <span className="mono-label">下一章</span>
                <span>{chapters[(activeIndex + 1) % chapters.length]!.title}</span>
              </button>
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}
