export type Release = {
  version: string;
  date: string;
  headline: string;
  summary: string;
  current?: boolean;
};

export const releases: Release[] = [
  {
    version: "0.9.0",
    date: "2026-09-04",
    current: true,
    headline: "连接池重写，源站模块系统登场",
    summary:
      "分片存储与真正的全局 LRU 重写了连接池；新增 upstream module 体系；HTTP 解析与成帧边界得到系统加固；Prometheus 拆分为独立 crate；平滑关停与升级链路更稳。",
  },
  {
    version: "0.8.0",
    date: "2026-03-02",
    headline: "mTLS 客户端证书校验与子请求管道",
    summary:
      "mTLS 配置支持校验客户端证书，新增 Pipe 子请求状态机、服务级依赖与 ProxyServiceBuilder。",
  },
  {
    version: "0.7.0",
    date: "2026-01-30",
    headline: "可扩展的 TLS 摘要与连接过滤",
    summary:
      "SslDigest 可携带自定义 TLS 上下文，新增 ConnectionFilter trait 用于更早的 TCP 连接过滤。",
  },
  {
    version: "0.6.0",
    date: "2025-08-15",
    headline: "抬高 h2 版本下限，修补 HTTP/2 攻击面",
    summary: "提升 h2 依赖的最低版本以防御 MadeYouReset 一类的 HTTP/2 快速重置攻击。",
  },
  {
    version: "0.5.0",
    date: "2025-05-09",
    headline: "连接钩子、重试上限与 TCP 超时",
    summary: "新增新建后端 TCP 连接的钩子，支持配置请求重试上限与 TCP user timeout。",
  },
  {
    version: "0.4.0",
    date: "2024-11-01",
    headline: "rustls 预览与 Windows 实验支持",
    summary: "引入初步的 rustls 支持，开始实验性支持 Windows，并允许完全不启用 TLS。",
  },
  {
    version: "0.3.0",
    date: "2024-07-12",
    headline: "HTTP 模块、请求体过滤与 H2c",
    summary: "支持第三方 HTTP 模块，新增 request_body_filter，并加入 H2c 支持。",
  },
  {
    version: "0.2.0",
    date: "2024-05-10",
    headline: "H2 trailer 与 TCP 缓冲区调优",
    summary: "支持下游 HTTP/2 trailer、后端响应 trailer 过滤，以及 TCP 接收缓冲区大小设置。",
  },
  {
    version: "0.1.1",
    date: "2024-04-05",
    headline: "开放监听文件描述符类型",
    summary: "Server::new 接受 Into<Option<T>>，公开 ListenFds 与 Fds 类型。",
  },
  {
    version: "0.1.0",
    date: "2024-02-28",
    headline: "Pingora 首次开源",
    summary: "Cloudflare 将支撑其边缘网络多年的 Rust 代理框架以 Apache-2.0 许可开源。",
  },
];

export const releaseZeroNine = {
  version: "0.9.0",
  date: "2026-09-04",
  highlights: [
    {
      title: "连接池重写",
      body: "分片存储与真正的全局 LRU，修掉陈旧条目与竞态窗口。",
    },
    {
      title: "源站模块系统",
      body: "新增 upstream module 体系，在源站压缩之前介入响应处理。",
    },
    {
      title: "HTTP 成帧加固",
      body: "保留非 origin-form 请求目标、逐跳头清洗、过期折行归一化、更严格的请求目标校验，以及有界的 HTTP/2 默认限制。",
    },
    {
      title: "Prometheus 独立",
      body: "Prometheus 集成拆为 pingora-prometheus crate，成为可选能力。",
    },
    {
      title: "更稳的关停与升级",
      body: "负载均衡器关停更及时，文件描述符生命周期修复，关停通知锁竞争更低。",
    },
  ],
  breaking: [
    "部分 crate 的最低 Rust 版本升至 1.85；pingora-foundations 声明 MSRV 1.88。",
    "RequestHeader 与 ResponseHeader 不再实现 DerefMut，避免不受控修改破坏内部不变量。",
    "移除 async_write_vec API，请改用 tokio::io::AsyncWriteExt::write_all_buf。",
    "Prometheus 集成从 pingora-core 移至 pingora-prometheus；pingora-cache 的 tracing 变为可选。",
    "升级到 boring-rs 5.x API；PeerOptions::curve 改用 Cow。",
    "发往后端的请求默认剥离逐跳头与 Connection 点名的头，旧行为需要显式开启兼容设置。",
    "默认 HTTP/2 服务端限制不再无界。",
    "缓存相关调整：移除 CacheKey 的 namespace 参数；PurgeOutcome 新增 Expired；LruShard 不再实现 Default。",
  ],
  counts: [
    { label: "新特性", value: "35" },
    { label: "安全与加固", value: "10" },
    { label: "缺陷修复", value: "12" },
    { label: "破坏性变更", value: "13" },
  ],
};
