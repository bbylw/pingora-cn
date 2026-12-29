import type { Block } from "../../data/manual";
import { sectionId } from "../../data/docs";
import { navigate } from "../../lib/router";
import { renderInline } from "../../lib/inline";
import { CodeBlock } from "../CodeBlock";

type BlocksProps = {
  blocks: Block[];
  basePath: string;
};

export function Blocks({ blocks, basePath }: BlocksProps) {
  return (
    <div className="doc-blocks">
      {blocks.map((block, index) => {
        switch (block.t) {
          case "p":
            return (
              <p className="doc-p" key={index}>
                {renderInline(block.text)}
              </p>
            );
          case "h": {
            const id = sectionId(index);
            return (
              <h2 className="doc-h2" id={id} key={index}>
                {block.text}
                <a
                  className="doc-h2__anchor"
                  href={`#${id}`}
                  aria-label={`定位到：${block.text}`}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(`${basePath}#${id}`);
                  }}
                >
                  #
                </a>
              </h2>
            );
          }
          case "list":
            return (
              <ul className="doc-list" key={index}>
                {block.items.map((item) => (
                  <li key={item}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case "code":
            return (
              <div className="doc-code" key={index}>
                <CodeBlock code={block.code} lang={block.lang} label={block.label} />
              </div>
            );
          case "table":
            return (
              <div className="doc-table-wrap" key={index}>
                <table className="doc-table">
                  <caption className="sr-only">对照表</caption>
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
                        {row.map((cell, cellIndex) =>
                          cellIndex === 0 ? (
                            <th key={cellIndex} scope="row">
                              {renderInline(cell)}
                            </th>
                          ) : (
                            <td key={cellIndex}>{renderInline(cell)}</td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "note":
            return (
              <aside className="doc-note" key={index}>
                <span className="doc-note__badge">NOTE</span>
                <div>
                  <strong>{block.title}</strong>
                  <p>{renderInline(block.text)}</p>
                </div>
              </aside>
            );
        }
      })}
    </div>
  );
}
