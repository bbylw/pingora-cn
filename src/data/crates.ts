export type CrateLayer =
  | "entry"
  | "core"
  | "proxy"
  | "tls"
  | "balance"
  | "cache"
  | "observe"
  | "dev";

export type Crate = {
  name: string;
  layer: CrateLayer;
  role: string;
  summary: string;
  spec?: string;
  docs?: string;
};

export const crateLayers: { id: CrateLayer; label: string; latin: string }[] = [
  { id: "entry", label: "入口", latin: "ENTRY" },
  { id: "core", label: "核心", latin: "CORE" },
  { id: "proxy", label: "代理", latin: "PROXY" },
  { id: "tls", label: "TLS", latin: "TLS" },
  { id: "balance", label: "调度", latin: "SCHEDULING" },
  { id: "cache", label: "缓存", latin: "CACHE" },
  { id: "observe", label: "观测", latin: "OBSERVE" },
  { id: "dev", label: "工程", latin: "TOOLING" },
];

export const crates: Crate[] = [
  {
    name: "pingora",
    layer: "entry",
    role: "统一入口",
    summary: "重导出核心能力，并通过 feature 挂载 proxy、lb、cache 与 TLS 后端。",
    spec: "feature: openssl · boringssl · s2n · rustls · proxy · lb · cache",
  },
  {
    name: "pingora-core",
    layer: "core",
    role: "地基",
    summary: "服务、监听器、连接池、后端连接（Peer）与协议实现，是整套框架的地基。",
  },
  {
    name: "pingora-foundations",
    layer: "core",
    role: "遥测接入",
    summary: "对接 foundations 遥测体系，把日志、指标与追踪接到 Pingora 服务里。",
  },
  {
    name: "pingora-http",
    layer: "core",
    role: "HTTP 头",
    summary: "保留原始大小写的 HTTP 头对象，以及请求头与响应头 API。",
  },
  {
    name: "pingora-http-parser",
    layer: "core",
    role: "HTTP/1 解析",
    summary: "HTTP/1 解析的兼容层，独立发布以便独立演进而非牵动整条版本线。",
  },
  {
    name: "pingora-error",
    layer: "core",
    role: "错误模型",
    summary: "统一的 Error 与 Result：错误类型、来源、因果链与上下文。",
  },
  {
    name: "pingora-runtime",
    layer: "core",
    role: "运行时",
    summary: "对 Tokio 运行时的封装，管理线程与任务调度。",
  },
  {
    name: "pingora-pool",
    layer: "core",
    role: "连接池",
    summary: "面向高并发、高 RPS 的通用连接池。",
  },
  {
    name: "pingora-header-serde",
    layer: "core",
    role: "头序列化",
    summary: "可压缩的 HTTP 响应头序列化，体积约为 HTTP/1.1 线上格式的三分之一。",
  },
  {
    name: "pingora-proxy",
    layer: "proxy",
    role: "可编程代理",
    summary: "ProxyHttp trait 定义请求生命周期的全部阶段与过滤器，是编写代理的主战场。",
  },
  {
    name: "pingora-openssl",
    layer: "tls",
    role: "TLS 后端",
    summary: "OpenSSL 适配，最常见、生态最成熟的 TLS 选择。",
  },
  {
    name: "pingora-boringssl",
    layer: "tls",
    role: "TLS 后端",
    summary: "BoringSSL 适配，与 Chrome 同源，可覆盖 FIPS 兼容场景。",
  },
  {
    name: "pingora-s2n",
    layer: "tls",
    role: "TLS 后端",
    summary: "AWS s2n-tls 适配，提供安全策略、PSK 与盲化延迟等选项。",
  },
  {
    name: "pingora-rustls",
    layer: "tls",
    role: "TLS 后端",
    summary: "基于 rustls 的纯 Rust TLS 适配，目前标注为实验性。",
  },
  {
    name: "pingora-load-balancing",
    layer: "balance",
    role: "负载均衡",
    summary: "服务发现、健康检查与负载均衡算法：LoadBalancer、TcpHealthCheck 等。",
  },
  {
    name: "pingora-ketama",
    layer: "balance",
    role: "一致性哈希",
    summary: "nginx 一致性哈希函数的 Rust 移植。",
  },
  {
    name: "pingora-limits",
    layer: "balance",
    role: "限流",
    summary: "限流与线程安全的事件频率估算，提供 Rate 限流器。",
  },
  {
    name: "pingora-timeout",
    layer: "balance",
    role: "定时器",
    summary: "轻量高效的异步定时器系统；长超时按配置交给 Tokio 原生定时器。",
  },
  {
    name: "pingora-cache",
    layer: "cache",
    role: "HTTP 缓存",
    summary: "代理的 HTTP 缓存层（alpha）：缓存锁、变体与条件校验。",
  },
  {
    name: "pingora-memory-cache",
    layer: "cache",
    role: "内存缓存",
    summary: "带缓存锁的异步内存缓存，避免热点失效时发生缓存击穿。",
  },
  {
    name: "tinyufo",
    layer: "cache",
    role: "缓存算法",
    summary: "内存缓存背后的算法：TinyLFU 负责准入，S3-FIFO 负责淘汰。",
  },
  {
    name: "pingora-lru",
    layer: "cache",
    role: "LRU",
    summary: "面向内存效率、并发访问与持久化的 LRU 实现。",
  },
  {
    name: "pingora-prometheus",
    layer: "observe",
    role: "指标服务",
    summary: "Prometheus 指标 HTTP 服务；0.9.0 起从核心拆分为独立 crate。",
    docs: "https://docs.rs/pingora-prometheus",
  },
  {
    name: "pingora-test-utils",
    layer: "dev",
    role: "测试工具",
    summary: "服务与库的测试工具，包含测试用的 HTTP 源站。",
  },
];

export const topology = {
  server: {
    title: "Server",
    latin: "引导与配置",
    body: "持有全局配置与所有 Service，负责信号处理、平滑升级与 daemon 化。",
  },
  service: {
    title: "Service",
    latin: "可运行单元",
    body: "监听 TCP 或 UDS；代理服务由 http_proxy_service() 构造，也可挂载 Prometheus 或后台任务服务。",
  },
  proxy: {
    title: "ProxyHttp",
    latin: "请求级逻辑",
    body: "每个请求依次穿过 CTX 与十五个阶段；upstream_peer() 是唯一必须实现的方法。",
  },
  peer: {
    title: "HttpPeer",
    latin: "一次连接",
    body: "地址、TLS、超时与证书策略的集合；连接结束归还连接池，等待下一个请求复用。",
  },
};
