import { useMemo, type ReactNode } from "react";
import { getDocBySlug, getToc } from "../data/docs";
import { DocsLayout } from "../components/docs/DocsLayout";
import { DocsHome } from "../components/docs/DocsHome";
import { DocArticle } from "../components/docs/DocArticle";
import { DocHeader } from "../components/docs/DocHeader";
import { QuickStart } from "../components/docs/QuickStart";
import { CratesAtlas } from "../components/docs/CratesAtlas";
import { Releases } from "../components/docs/Releases";
import { NotFound } from "./NotFound";

export function DocsPage({ slug }: { slug: string }) {
  const doc = getDocBySlug(slug);
  const toc = useMemo(() => (doc ? getToc(doc) : []), [doc]);

  if (!doc) return <NotFound />;

  let content: ReactNode;
  switch (doc.kind) {
    case "home":
      content = <DocsHome />;
      break;
    case "quickstart":
      content = <QuickStart />;
      break;
    case "crates":
      content = (
        <article className="doc-page">
          <DocHeader doc={doc} />
          <CratesAtlas />
        </article>
      );
      break;
    case "releases":
      content = <Releases />;
      break;
    default:
      content = <DocArticle doc={doc} />;
  }

  return (
    <DocsLayout doc={doc} toc={toc}>
      {content}
    </DocsLayout>
  );
}
