import { getDocGroup, type DocEntry } from "../../data/docs";
import { Link, navigate } from "../../lib/router";
import { useDocsToc } from "./toc-context";

export function DocHeader({ doc }: { doc: DocEntry }) {
  const group = getDocGroup(doc.group);
  const { toc, path } = useDocsToc();

  return (
    <>
      <header className="doc-header">
        <nav className="doc-crumb" aria-label="面包屑">
          <Link to="/docs">文档</Link>
          <span aria-hidden="true">/</span>
          <span>{group?.label}</span>
          <span aria-hidden="true">/</span>
          <span className="is-current">{doc.no}</span>
        </nav>
        <div className="doc-header__top">
          <span className="mono-label">{doc.latin}</span>
          <span className="doc-header__no">{doc.no}</span>
        </div>
        <h1>{doc.title}</h1>
        <p className="doc-lede">{doc.lede}</p>
        <div className="doc-header__facts">
          <span>{doc.minutes} 分钟阅读</span>
          <span>适用版本 0.9.0</span>
          <span>Rust 1.85+</span>
        </div>
      </header>

      {toc.length > 0 ? (
        <details className="doc-toc-mobile">
          <summary>
            本页目录
            <span>{toc.length} 节</span>
          </summary>
          <ol>
            {toc.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(`${path}#${item.id}`);
                    const details = event.currentTarget.closest("details");
                    details?.removeAttribute("open");
                  }}
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </details>
      ) : null}
    </>
  );
}
