import { chapters, type Block, type CodeLang, type Chapter } from "./manual";
import { quickExtras, quickSteps, quickTabs, systemFacts } from "./quickstart";
import { crateLayers, crates } from "./crates";
import { phases, phaseGroups } from "./phases";
import { releaseZeroNine, releases } from "./releases";

export type DocGroupId = "start" | "core" | "guides" | "reference";
export type DocKind =
  | "home"
  | "quickstart"
  | "lifecycle"
  | "failover"
  | "crates"
  | "releases"
  | "chapter";

export type DocEntry = {
  slug: string;
  path: string;
  group: DocGroupId;
  no: string;
  title: string;
  navTitle: string;
  latin: string;
  lede: string;
  minutes: number;
  kind: DocKind;
  chapterId?: string;
};

export type DocGroup = {
  id: DocGroupId;
  label: string;
  latin: string;
  docs: DocEntry[];
};

export const docHome: DocEntry = {
  slug: "",
  path: "/docs",
  group: "start",
  no: "00",
  title: "Pingora 工程手册",
  navTitle: "文档首页",
  latin: "DOCUMENTATION",
  lede: "从第一行代码到每秒四千万次请求：一层层拆开 Pingora 的编程模型、请求生命周期与生产实践。",
  minutes: 0,
  kind: "home",
};

const chapterBySlug: Record<string, string> = {
  overview: "overview",
  lifecycle: "phases",
  peer: "peer",
  ctx: "ctx",
  errors: "errors",
  failover: "failover",
  pooling: "pooling",
  takeover: "takeover",
  operations: "operations",
  runtime: "runtime",
  internals: "internals",
};

const chapterMeta: Record<string, { latin: string; lede: string }> = {
  overview: {
    latin: "MENTAL MODEL",
    lede: "Pingora 的编程模型只有三层：Server 管进程与生命周期，Service 管监听与连接，ProxyHttp 管每一个请求。大多数时候，你只需要写好最后这一层。",
  },
  lifecycle: {
    latin: "LIFECYCLE",
    lede: "一个请求从进入代理到写下日志，会依次穿过十五个阶段。有的必须实现，有的默认放行；每个阶段都摆好了可以落笔的位置。",
  },
  peer: {
    latin: "PEER & TLS",
    lede: "HttpPeer 是一次后端连接的完整描述：地址、TLS、SNI、超时与旧行为兼容位。把后端说清楚，请求才知道该如何抵达。",
  },
  ctx: {
    latin: "REQUEST CONTEXT",
    lede: "CTX 是绑定在单个请求上的状态袋，从第一个阶段一路传到 logging()，在请求结束时一起销毁。",
  },
  errors: {
    latin: "ERROR HANDLING",
    lede: "可恢复的失败用 fail_to_proxy() 处理，不可恢复的失败用 ErrorType 归类。把错误说清楚，比把错误吞掉更有用。",
  },
  failover: {
    latin: "FAILOVER",
    lede: "负载均衡器负责挑一个后端；健康检查、重试与失败钩子负责在它出错时把事情接住。",
  },
  pooling: {
    latin: "CONNECTION POOL",
    lede: "复用连接能省下握手与 TLS 协商。0.9.0 用分片存储与真正的全局 LRU 重写了连接池，也让生命周期更可预测。",
  },
  takeover: {
    latin: "TAKEOVER",
    lede: "ProxyHttp 的钩子足以让代理从一个转发器，变成路由层、鉴权层与观测点：改写请求、直接落笔响应、记录指标。",
  },
  operations: {
    latin: "OPERATIONS",
    lede: "从 systemd 托管到平滑升级，Pingora 把进程生命周期做成了框架能力：旧连接优雅退场，新进程接过监听套接字。",
  },
  runtime: {
    latin: "RUNTIME & METRICS",
    lede: "线程分组、守护进程、panic 处理与 Prometheus 指标：把运行时看清，线上行为才可预测、可观测、可调优。",
  },
  internals: {
    latin: "INTERNALS",
    lede: "连接如何被接住、任务如何被调度、代理为何只是应用的一种：往框架底下再走一层。",
  },
};

const navMeta: Record<string, { no: string; navTitle: string; minutes?: number }> = {
  "quick-start": { no: "01", navTitle: "快速开始", minutes: 6 },
  overview: { no: "02", navTitle: "编程模型" },
  lifecycle: { no: "03", navTitle: "请求生命周期" },
  peer: { no: "04", navTitle: "TLS 与后端 Peer" },
  ctx: { no: "05", navTitle: "请求上下文 CTX" },
  errors: { no: "06", navTitle: "错误处理" },
  failover: { no: "07", navTitle: "负载均衡与故障转移" },
  pooling: { no: "08", navTitle: "连接池与复用" },
  takeover: { no: "09", navTitle: "接管请求" },
  operations: { no: "10", navTitle: "启动、停止与升级" },
  runtime: { no: "11", navTitle: "配置与可观测性" },
  internals: { no: "12", navTitle: "内部机制" },
  crates: { no: "13", navTitle: "Crate 图谱", minutes: 4 },
  releases: { no: "14", navTitle: "版本记录", minutes: 5 },
};

function chapterEntry(slug: string, chapterId: string): DocEntry {
  const chapter = chapters.find((item) => item.id === chapterId);
  if (!chapter) throw new Error(`missing chapter ${chapterId}`);
  const meta = chapterMeta[slug];
  const nav = navMeta[slug];
  return {
    slug,
    path: `/docs/${slug}`,
    group: "core",
    no: nav.no,
    title: chapter.title,
    navTitle: nav.navTitle,
    latin: meta.latin,
    lede: meta.lede,
    minutes: nav.minutes ?? chapter.minutes,
    kind: slug === "lifecycle" ? "lifecycle" : slug === "failover" ? "failover" : "chapter",
    chapterId,
  };
}

const quickStart: DocEntry = {
  slug: "quick-start",
  path: "/docs/quick-start",
  group: "start",
  no: "01",
  title: "十分钟，跑起第一个代理",
  navTitle: "快速开始",
  latin: "QUICK START",
  lede: "从空项目到带健康检查的轮询负载均衡器：四步完成，每一行代码都可以直接复制。",
  minutes: 6,
  kind: "quickstart",
};

const cratesEntry: DocEntry = {
  slug: "crates",
  path: "/docs/crates",
  group: "reference",
  no: "13",
  title: "24 个 crate 的分层地图",
  navTitle: "Crate 图谱",
  latin: "CRATE ATLAS",
  lede: "从统一入口到 TLS、缓存、调度与观测，按层挑选需要的积木，也可以只用最上层的 pingora。",
  minutes: 4,
  kind: "crates",
};

const releasesEntry: DocEntry = {
  slug: "releases",
  path: "/docs/releases",
  group: "reference",
  no: "14",
  title: "版本记录",
  navTitle: "版本记录",
  latin: "RELEASES",
  lede: "从 0.1.0 首次开源到 0.9.0，沿着时间线看清每一次演进与破坏性变更。",
  minutes: 5,
  kind: "releases",
};

const coreDocs = [
  chapterEntry("overview", chapterBySlug.overview),
  chapterEntry("lifecycle", chapterBySlug.lifecycle),
  chapterEntry("peer", chapterBySlug.peer),
  chapterEntry("ctx", chapterBySlug.ctx),
  chapterEntry("errors", chapterBySlug.errors),
];

const guideDocs = [
  chapterEntry("failover", chapterBySlug.failover),
  chapterEntry("pooling", chapterBySlug.pooling),
  chapterEntry("takeover", chapterBySlug.takeover),
  chapterEntry("operations", chapterBySlug.operations),
  chapterEntry("runtime", chapterBySlug.runtime),
  chapterEntry("internals", chapterBySlug.internals),
];

for (const doc of guideDocs) doc.group = "guides";

export const docGroups: DocGroup[] = [
  { id: "start", label: "起步", latin: "START", docs: [quickStart] },
  { id: "core", label: "核心概念", latin: "CORE", docs: coreDocs },
  { id: "guides", label: "进阶指南", latin: "GUIDES", docs: guideDocs },
  { id: "reference", label: "参考", latin: "REFERENCE", docs: [cratesEntry, releasesEntry] },
];

const entryMap = new Map<string, DocEntry>([["", docHome]]);
for (const group of docGroups) {
  for (const doc of group.docs) entryMap.set(doc.slug, doc);
}

export const allDocs: DocEntry[] = [docHome, ...docGroups.flatMap((group) => group.docs)];

export const orderedDocs: DocEntry[] = docGroups.flatMap((group) => group.docs);

export function getDocBySlug(slug: string): DocEntry | undefined {
  return entryMap.get(slug);
}

export function getDocGroup(groupId: DocGroupId): DocGroup | undefined {
  return docGroups.find((group) => group.id === groupId);
}

export function sectionId(blockIndex: number) {
  return `sec-${blockIndex}`;
}

export function getBlocks(doc: DocEntry): Block[] | undefined {
  if (doc.kind !== "chapter" && doc.kind !== "lifecycle" && doc.kind !== "failover")
    return undefined;
  return chapters.find((chapter) => chapter.id === doc.chapterId)?.blocks;
}

export type TocItem = { id: string; text: string };

/** Returns the heading bars for a doc page (custom pages have their own interactive sections). */
export function getToc(doc: DocEntry): TocItem[] {
  const blocks = getBlocks(doc);
  if (!blocks) {
    if (doc.kind === "quickstart") {
      return [
        { id: "qs-files", text: "四个文件" },
        { id: "qs-steps", text: "四步跑通" },
        { id: "qs-extras", text: "延伸与系统要求" },
      ];
    }
    if (doc.kind === "crates") {
      return [
        { id: "crates-topology", text: "三层结构" },
        { id: "crates-atlas", text: "分层图谱" },
        { id: "crates-feature", text: "按需启用 feature" },
      ];
    }
    if (doc.kind === "releases") {
      return [
        { id: "releases-090", text: "0.9.0 重点" },
        { id: "releases-timeline", text: "完整时间线" },
      ];
    }
    return [];
  }

  const toc: TocItem[] = [];
  if (doc.kind === "lifecycle") toc.push({ id: "phase-explorer", text: "互动：十五个阶段" });
  if (doc.kind === "failover") toc.push({ id: "failover-bench", text: "互动：故障演练" });
  blocks.forEach((block, index) => {
    if (block.t === "h") toc.push({ id: sectionId(index), text: block.text });
  });
  return toc;
}

export function adjacentDocs(doc: DocEntry): { prev?: DocEntry; next?: DocEntry } {
  if (doc.kind === "home") return { next: docGroups[0]?.docs[0] };
  const index = orderedDocs.findIndex((item) => item.path === doc.path);
  if (index < 0) return {};
  return {
    prev: index === 0 ? docHome : orderedDocs[index - 1],
    next: orderedDocs[index + 1],
  };
}

export type SearchEntry = {
  id: string;
  page: string;
  section: string;
  path: string;
  text: string;
  group: string;
};

function stripInline(text: string) {
  return text.replaceAll("`", "").replaceAll("**", "");
}

function blockText(block: Block): string {
  switch (block.t) {
    case "p":
      return block.text;
    case "list":
      return block.items.join(" ");
    case "table":
      return `${block.head.join(" ")} ${block.rows.map((row) => row.join(" ")).join(" ")}`;
    case "note":
      return `${block.title}：${block.text}`;
    case "code":
      return block.label ?? "";
    case "h":
      return block.text;
  }
}

export function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const doc of allDocs) {
    const group = doc.kind === "home" ? "文档首页" : (getDocGroup(doc.group)?.label ?? "");
    if (doc.kind !== "home") {
      entries.push({
        id: `${doc.slug}-intro`,
        page: doc.navTitle,
        section: doc.title,
        path: doc.path,
        text: stripInline(doc.lede),
        group,
      });
    }

    const blocks = getBlocks(doc);
    if (blocks) {
      blocks.forEach((block, index) => {
        if (block.t !== "h") return;
        let text = "";
        for (let i = index + 1; i < blocks.length; i += 1) {
          const next = blocks[i];
          if (!next || next.t === "h") break;
          text += `${blockText(next)} `;
          if (text.length > 260) break;
        }
        entries.push({
          id: `${doc.slug}-${index}`,
          page: doc.navTitle,
          section: block.text,
          path: `${doc.path}#${sectionId(index)}`,
          text: stripInline(text.trim()).slice(0, 220),
          group,
        });
      });
    }

    if (doc.kind === "quickstart") {
      quickSteps.forEach((step, index) => {
        entries.push({
          id: `quick-step-${index}`,
          page: doc.navTitle,
          section: `${step.no} · ${step.title}`,
          path: doc.path,
          text: stripInline(step.body),
          group,
        });
      });
      entries.push({
        id: "quick-files",
        page: doc.navTitle,
        section: "四个文件",
        path: `${doc.path}#qs-files`,
        text: `src/main.rs、Cargo.toml、conf.yaml、运行与升级命令：${quickTabs.map((tab) => tab.hint).join("；")}`,
        group,
      });
      entries.push({
        id: "quick-system",
        page: doc.navTitle,
        section: "系统要求",
        path: `${doc.path}#qs-extras`,
        text: systemFacts.map((fact) => `${fact.label} ${fact.value}`).join("，"),
        group,
      });
      entries.push({
        id: "quick-extras",
        page: doc.navTitle,
        section: "改连自己的后端 · 后台运行",
        path: `${doc.path}#qs-extras`,
        text: quickExtras.map((item) => `${item.title}：${item.body}`).join(" "),
        group,
      });
    }

    if (doc.kind === "lifecycle") {
      for (const phase of phases) {
        entries.push({
          id: `phase-${phase.id}`,
          page: doc.navTitle,
          section: `${phase.name} · ${phase.title}`,
          path: doc.path,
          text: stripInline(phase.summary),
          group,
        });
      }
    }

    if (doc.kind === "crates") {
      entries.push({
        id: "crates-layers",
        page: doc.navTitle,
        section: "分层图谱",
        path: `${doc.path}#crates-atlas`,
        text: crateLayers.map((layer) => layer.label).join("、") + "：24 个 crate",
        group,
      });
      for (const crate of crates) {
        entries.push({
          id: `crate-${crate.name}`,
          page: doc.navTitle,
          section: crate.name,
          path: `${doc.path}#crates-atlas`,
          text: stripInline(`${crate.role}：${crate.summary} ${crate.spec ?? ""}`),
          group,
        });
      }
    }

    if (doc.kind === "releases") {
      entries.push({
        id: "release-090",
        page: doc.navTitle,
        section: `0.9.0 · ${releaseZeroNine.date}`,
        path: `${doc.path}#releases-090`,
        text: releaseZeroNine.highlights.map((item) => `${item.title}：${item.body}`).join(" "),
        group,
      });
      for (const release of releases) {
        entries.push({
          id: `release-${release.version}`,
          page: doc.navTitle,
          section: `${release.version} · ${release.date}`,
          path: `${doc.path}#releases-timeline`,
          text: stripInline(`${release.headline}：${release.summary}`),
          group,
        });
      }
    }

    if (doc.kind === "home") {
      for (const group of docGroups) {
        for (const item of group.docs) {
          entries.push({
            id: `home-${item.slug}`,
            page: item.navTitle,
            section: item.title,
            path: item.path,
            text: stripInline(item.lede),
            group: group.label,
          });
        }
      }
    }
  }

  return entries;
}

export { phaseGroups, releases, releaseZeroNine, quickTabs, quickSteps, quickExtras, systemFacts };
export type { Block, Chapter, CodeLang };
