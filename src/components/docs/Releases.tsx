import { getDocBySlug, releases, releaseZeroNine } from "../../data/docs";
import { DocHeader } from "./DocHeader";

export function Releases() {
  const doc = getDocBySlug("releases");
  if (!doc) return null;

  return (
    <article className="doc-page">
      <DocHeader doc={doc} />

      <section className="doc-section" id="releases-090">
        <div className="rel-hero">
          <div className="rel-hero__version">
            <span className="mono-label">CURRENT RELEASE</span>
            <strong>{releaseZeroNine.version}</strong>
            <span>{releaseZeroNine.date}</span>
          </div>
          <div className="rel-hero__counts">
            {releaseZeroNine.counts.map((item) => (
              <div key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <h2 className="doc-h2">这一版改了什么</h2>
        <div className="rel-highlights">
          {releaseZeroNine.highlights.map((item, index) => (
            <div key={item.title}>
              <span className="mono-label">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>

        <div className="rel-breaking">
          <div className="rel-breaking__head">
            <h3>破坏性变更与迁移提示</h3>
            <span>{releaseZeroNine.breaking.length} 项</span>
          </div>
          <ol>
            {releaseZeroNine.breaking.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="doc-section" id="releases-timeline">
        <h2 className="doc-h2">完整时间线</h2>
        <ol className="rel-timeline">
          {releases.map((release) => (
            <li key={release.version} className={release.current ? "is-current" : ""}>
              <div className="rel-time__meta">
                <strong>v{release.version}</strong>
                <span>{release.date}</span>
                {release.current ? <em>当前版本</em> : null}
              </div>
              <div className="rel-time__body">
                <h3>{release.headline}</h3>
                <p>{release.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
