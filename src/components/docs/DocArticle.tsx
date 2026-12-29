import { getBlocks, type DocEntry } from "../../data/docs";
import { Blocks } from "./Blocks";
import { DocHeader } from "./DocHeader";
import { PhaseExplorer } from "./PhaseExplorer";
import { FailoverBench } from "../landing/FailoverBench";

export function DocArticle({ doc }: { doc: DocEntry }) {
  const blocks = getBlocks(doc);

  return (
    <article className="doc-page">
      <DocHeader doc={doc} />

      {doc.kind === "lifecycle" ? (
        <div className="doc-embed">
          <PhaseExplorer />
        </div>
      ) : null}

      {doc.kind === "failover" ? (
        <div className="doc-embed doc-embed--bench" id="failover-bench">
          <FailoverBench variant="doc" />
          <p className="embed-caption">
            切换「健康检查」或点「发送请求」，观察轮询如何避开不可达节点；关闭健康检查后，127.0.0.1:343
            会重新被轮询到并返回 502。
          </p>
        </div>
      ) : null}

      {blocks ? (
        <>
          <div className="doc-blocks-head">
            <span className="mono-label">DETAILS</span>
            <h2 className="doc-h2 doc-h2--plain">实现细节与边界</h2>
          </div>
          <Blocks blocks={blocks} basePath={doc.path} />
        </>
      ) : null}
    </article>
  );
}
