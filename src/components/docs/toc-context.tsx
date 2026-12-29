import { createContext, useContext } from "react";
import type { TocItem } from "../../data/docs";

type DocsTocValue = {
  toc: TocItem[];
  path: string;
};

export const DocsTocContext = createContext<DocsTocValue>({ toc: [], path: "/docs" });

export function useDocsToc() {
  return useContext(DocsTocContext);
}
