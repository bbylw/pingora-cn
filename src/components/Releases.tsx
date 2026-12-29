import { releaseZeroNine, releases } from "../data/releases";
import { Reveal, SectionHeader } from "./Section";

export function Releases() {
  const older = releases.filter((release) => !release.current);

  return (
    <section className="section releases" id="releases">
      <div className="container">
        <SectionHeader
          index="07"
          latin="RELEASES"
          title={
            <>
              <span className="num-em">0.9.0</span>
              ：连接池重写，源站模块登场
            </>
          }
          lede="2026 年 9 月发布。这一版把最容易被忽视的连接复用处重新做了一遍，同时系统性地加固了 HTTP 解析与成帧边界；升级前，请先读完破坏性变更。"
        />

        <Reveal className="release-feature">
          <div className="release-feature__id">
            <p className="mono-label">LATEST RELEASE</p>
            <p className="release-feature__version">0.9.0</p>
            <p className="release-feature__date">2026-09-04 · Apache-2.0</p>
            <dl className="release-feature__counts">
              {releaseZeroNine.counts.map((count) => (
                <div key={count.label}>
                  <dt>{count.label}</dt>
                  <dd>{count.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="release-feature__highlights">
            <p className="mono-label">五条主线</p>
            <ol>
              {releaseZeroNine.highlights.map((item, index) => (
                <li key={item.title}>
                  <span className="release-feature__no">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <div className="release-breaking">
          <div className="release-breaking__head">
            <p className="mono-label">UPGRADE NOTES</p>
            <h3>升级前请留意</h3>
            <p>CHANGELOG 在 0.9.0 下列出了 13 项潜在破坏性变更。下面是最可能影响现有代码的几条。</p>
          </div>
          <ol className="release-breaking__list">
            {releaseZeroNine.breaking.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>

        <div className="release-timeline">
          <div className="release-timeline__head">
            <span className="mono-label">版本时间线</span>
            <span className="mono-label">2024 — 2026</span>
          </div>
          <ol>
            {older.map((release) => (
              <li key={release.version} className="release-row">
                <span className="release-row__date">{release.date}</span>
                <span className="release-row__version">{release.version}</span>
                <div className="release-row__body">
                  <h3>{release.headline}</h3>
                  <p>{release.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
