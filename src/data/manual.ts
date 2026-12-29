export type CodeLang = "rust" | "yaml" | "toml" | "shell" | "ini" | "text";

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "list"; items: string[] }
  | { t: "code"; lang: CodeLang; label: string; code: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "note"; title: string; text: string };

export type Chapter = {
  id: string;
  no: string;
  title: string;
  latin: string;
  minutes: number;
  lede: string;
  blocks: Block[];
};

export const chapters: Chapter[] = [
  {
    id: "overview",
    no: "00",
    title: "先看清整张地图",
    latin: "THE MAP",
    minutes: 3,
    lede: "Pingora 的编程模型只有三层：Server 管进程与生命周期，Service 管监听与连接，ProxyHttp 管每一个请求。大多数时候，你只需要写好最后这一层。",
    blocks: [
      {
        t: "table",
        head: ["名词", "职责"],
        rows: [
          ["`Server`", "读取配置与命令行参数，管理所有服务、信号处理与平滑升级"],
          ["`Service`", "监听 TCP 或 UDS 端点；代理服务由 `http_proxy_service()` 构造"],
          ["`ProxyHttp`", "请求的阶段钩子集合；`upstream_peer()` 是唯一必须实现的方法"],
          ["`CTX`", "请求级状态，在所有阶段之间传递，请求结束时销毁"],
          ["`HttpPeer`", "一次后端连接的完整描述：地址、TLS、SNI 与超时策略"],
        ],
      },
      {
        t: "p",
        text: "一个能跑起来的 Pingora 服务只需要两个入口：在 `main()` 里创建 `Server` 并 `run_forever()`，以及为你的结构体实现 `ProxyHttp`。",
      },
      {
        t: "code",
        lang: "rust",
        label: "最小骨架",
        code: `use async_trait::async_trait;
use pingora::prelude::*;
use std::sync::Arc;

struct Gateway;

#[async_trait]
impl ProxyHttp for Gateway {
    type CTX = ();

    fn new_ctx(&self) -> Self::CTX {}

    async fn upstream_peer(&self, _session: &mut Session, _ctx: &mut Self::CTX) -> Result<Box<HttpPeer>> {
        // 必须实现：决定连哪个后端
        Ok(Box::new(HttpPeer::new("127.0.0.1:9000", false, String::new())?))
    }
}

fn main() {
    let mut server = Server::new(None).unwrap();
    server.bootstrap();

    let mut service = http_proxy_service(&server.configuration, Gateway);
    service.add_tcp("0.0.0.0:6188");

    server.add_service(service);
    server.run_forever();
}`,
      },
      {
        t: "note",
        title: "心智模型",
        text: "一个最小代理只差一个 upstream_peer()：返回 HttpPeer，剩下的连接池、协议解析、超时、信号处理与升级都交给 Pingora。",
      },
    ],
  },
  {
    id: "phases",
    no: "01",
    title: "请求穿过十五个阶段",
    latin: "LIFECYCLE",
    minutes: 8,
    lede: "每个被代理的 HTTP 请求从读到下游请求头开始，到响应写完、连接归还结束。代理在整条路径上留出阶段钩子，让自定义逻辑可以插入任意位置。",
    blocks: [
      {
        t: "p",
        text: "所有阶段都可以访问同一个请求级 `CTX`，大多数阶段都是可选的 async 函数并返回 `pingora_error::Result<_>`。当某个阶段返回 `Err` 时，`fail_to_proxy()` 会被调用，请求随之终止。",
      },
      {
        t: "table",
        head: ["阶段", "典型用途"],
        rows: [
          ["`early_request_filter`", "在一切逻辑（包括下游模块）之前做细粒度控制"],
          [
            "`early_request_body_filter`",
            "开启 `early_body_buffer` 时，在选路前读取并过滤完整请求体",
          ],
          ["`request_filter`", "校验、限流、初始化 CTX；可以直接写回响应并短路"],
          ["`proxy_upstream_filter`", "决定是否继续请求后端；返回 false 默认短路为 502"],
          ["`upstream_peer`", "选择后端与连接方式，必须实现"],
          ["`connected_to_upstream`", "连接成功；记录 RTT、TLS 套件等连接信息"],
          ["`fail_to_connect`", "连接失败；可标记重试，从而触发故障转移"],
          ["`upstream_request_filter`", "发送前改写请求头"],
          ["`request_body_filter`", "逐块处理发往后端的请求体"],
          ["`adjust_upstream_modules`", "feature：在源站模块处理响应头之前配置模块"],
          ["`upstream_response_filter`", "在写入缓存与下发前修改后端响应头、体与 trailer"],
          ["`response_filter`", "在发往下游前修改响应头、体与 trailer"],
          ["`error_while_proxy`", "连接建立后的代理错误；幂等请求可重试"],
          ["`fail_to_proxy`", "统一的错误处理与错误响应"],
          ["`logging`", "成功或失败都会到达的最后一站"],
        ],
      },
      {
        t: "h",
        text: "什么时候用哪一个",
      },
      {
        t: "list",
        items: [
          "校验输入、做鉴权或限流：`request_filter()`，需要短路时调用 `session.respond_error(code).await` 并返回 `Ok(true)`。",
          "路由与选后端：`upstream_peer()`。它会在每次重试前再次被调用，因此可以在 CTX 里记录尝试次数来切换后端。",
          "改写发往后端的请求头：`upstream_request_filter()`；改写响应头：`response_filter()`。",
          "记录访问日志与指标：`logging()`，通过 `session.response_written()` 拿到已写给客户端的状态码。",
        ],
      },
      {
        t: "note",
        title: "为什么响应有两组过滤器",
        text: "upstream_response_* 与 response_* 成对存在，是为了配合 HTTP 缓存：前者发生在缓存之前，决定“缓存里存什么”；后者发生在下发之前，决定“客户端看到什么”。",
      },
      {
        t: "p",
        text: "除了阶段之外，还有几个常用回调：`request_summary()` 定制错误日志中的请求摘要；`suppress_error_log()` 过滤不想记录的错误；`should_handle_downstream_abandonment()` 决定是否接管提前离开的客户端；`suppress_proxy_warn_log()` 以实验方式过滤代理警告日志。",
      },
    ],
  },
  {
    id: "peer",
    no: "02",
    title: "把一个后端说清楚",
    latin: "PEER & TLS",
    minutes: 6,
    lede: "upstream_peer() 返回的 HttpPeer 描述“连哪里、怎么连”。它由连接目标与 PeerOptions 两部分组成。",
    blocks: [
      {
        t: "table",
        head: ["HttpPeer 字段", "含义"],
        rows: [
          ["`address: SocketAddr`", "要连接的 IP:Port"],
          ["`scheme: Scheme`", "HTTP 或 HTTPS"],
          ["`sni: String`", "TLS 使用的 SNI，仅 HTTPS"],
          ["`proxy: Option<Proxy>`", "通过 CONNECT 代理发起请求"],
          ["`client_cert_key`", "与后端做 mTLS 时使用的客户端证书"],
          ["`options: PeerOptions`", "超时、证书校验、ALPN 等连接选项"],
        ],
      },
      {
        t: "table",
        head: ["PeerOptions 字段", "含义"],
        rows: [
          ["`connection_timeout`", "建立 TCP 连接的超时"],
          ["`total_connection_timeout`", "包括 TLS 握手在内的总超时"],
          ["`read_timeout` / `write_timeout`", "每次读 / 写后重新计时的超时"],
          ["`idle_timeout`", "空闲连接在关闭或回收前等待复用的时长"],
          ["`verify_cert` / `verify_hostname`", "是否校验证书与证书主机名"],
          ["`ca` / `alternative_cn`", "自定义根证书，或接受指定 CN"],
          ["`alpn`", "在 ALPN 中宣告 http1.1 与 / 或 http2"],
        ],
      },
      {
        t: "code",
        lang: "rust",
        label: "为一个后端设定超时",
        code: `let mut peer = Box::new(HttpPeer::new(
    ("192.0.2.10", 443),
    true,
    "api.example.com".to_string(),
)?);
peer.options.connection_timeout = Some(Duration::from_millis(100));
peer.options.read_timeout = Some(Duration::from_secs(2));
peer.options.idle_timeout = Some(Duration::from_secs(30)); // 0 表示不复用
Ok(peer)`,
      },
      {
        t: "h",
        text: "逐跳请求头的处理",
      },
      {
        t: "p",
        text: "默认情况下，Pingora 会在把请求发往 HTTP 后端之前剥离逐跳请求头，以及被 `Connection` 点名的字段。如果过滤器移除了已知的 `Content-Length` 却继续流式发送请求体，Pingora 会自动补上 `Transfer-Encoding: chunked`。合法的 WebSocket 升级握手会被规范化转发，其他 HTTP/1 升级默认不转发。",
      },
      {
        t: "p",
        text: "当 `Connection` 点名了 `Host`、`X-Forwarded-For`、`X-Forwarded-Proto` 或形似伪头的字段时，请求会被拒绝；点名十个及以上字段同样会被拒绝，避免清洗过程悄悄抹掉路由或来源信息。",
      },
      {
        t: "note",
        title: "需要旧行为时",
        text: "可以显式设置 HttpUpstreamRequestPolicy::preserve() 恢复透传。该预设不符合 RFC，兼容责任由使用方承担；它也让 upstream_request_filter() 成为逐跳请求头处理的唯一负责人。",
      },
    ],
  },
  {
    id: "failover",
    no: "03",
    title: "失败、重试与故障转移",
    latin: "FAILOVER",
    minutes: 5,
    lede: "在响应头发给下游之前，失败有三种处理方式：写回错误页、重试同一个后端，或换一个后端。响应头一旦发出，剩下的只有记录错误并放弃请求。",
    blocks: [
      {
        t: "list",
        items: [
          "要启用重试，在 `fail_to_connect()` 或 `error_while_proxy()` 中调用 `e.set_retry(true)`。",
          "要做故障转移，还需要更新 CTX，让下一次 `upstream_peer()` 不再选择同一个 Peer。",
        ],
      },
      {
        t: "p",
        text: "`fail_to_connect()` 被调用时，Pingora 保证还没有任何字节发往后端，因此重试是安全的。对于 `POST` 这类非幂等请求，除非足够了解后端，不建议在 `error_while_proxy()` 之后重试。",
      },
      {
        t: "code",
        lang: "rust",
        label: "失败后换一个后端",
        code: `pub struct MyCtx {
    tries: usize,
}

impl ProxyHttp for MyProxy {
    type CTX = MyCtx;
    fn new_ctx(&self) -> Self::CTX {
        MyCtx { tries: 0 }
    }

    fn fail_to_connect(
        &self,
        _session: &mut Session,
        _peer: &HttpPeer,
        ctx: &mut Self::CTX,
        mut e: Box<Error>,
    ) -> Box<Error> {
        if ctx.tries > 0 {
            return e;
        }
        ctx.tries += 1;
        e.set_retry(true);
        e
    }

    async fn upstream_peer(&self, _session: &mut Session, ctx: &mut Self::CTX) -> Result<Box<HttpPeer>> {
        let addr = if ctx.tries < 1 { ("192.0.2.1", 443) } else { ("1.1.1.1", 443) };
        let mut peer = Box::new(HttpPeer::new(addr, true, "one.one.one.one".to_string())?);
        peer.options.connection_timeout = Some(Duration::from_millis(100));
        Ok(peer)
    }
}`,
      },
      {
        t: "p",
        text: "在这个例子里，第一次尝试连接 `192.0.2.1`；失败后在 `fail_to_connect()` 中把 `tries` 加一，并标记为可重试。重新进入 `upstream_peer()` 时改连 `1.1.1.1`。如果仍然失败，因为 `tries` 已不为零，不再重试：连接超时由默认的 `fail_to_proxy()` 返回 504，其他连接错误返回 502。",
      },
      {
        t: "h",
        text: "客户端已经离开，还要继续重试吗",
      },
      {
        t: "p",
        text: "Pingora 不会在重试前主动检查客户端是否还在。可以在每次尝试前调用 `session.downstream_gone()`：若返回 `Some`，就返回一个不可重试的 `ConnectionClosed` 错误，所有重试随即停止。这个检查并不等待，进行中的连接尝试仍会继续。",
      },
      {
        t: "code",
        lang: "rust",
        label: "客户端离开即停止重试",
        code: `async fn upstream_peer(&self, session: &mut Session, ctx: &mut Self::CTX) -> Result<Box<HttpPeer>> {
    if session.downstream_gone().is_some() {
        return Err(Error::explain(ConnectionClosed, "client gone").into_down());
    }
    // 选择后端
}`,
      },
      {
        t: "note",
        title: "首个请求也要尝试",
        text: "上面的检查连第一次尝试也会拦住。如果希望每个请求至少有第一次机会，可以在 CTX 里放一个计数器跳过首次检查；并把检查结果存进 CTX，在 fail_to_proxy() 里读取，而不是再次调用。",
      },
    ],
  },
  {
    id: "pooling",
    no: "04",
    title: "连接池与复用",
    latin: "POOLING",
    minutes: 3,
    lede: "请求结束后，通往 Peer 的连接会被保留并加入连接池，供后续请求复用。这一切自动发生，无需额外配置。",
    blocks: [
      {
        t: "p",
        text: "复用已经建立的连接，省去了建立连接与握手的延迟和算力，直接提升服务的整体性能与可扩展性。",
      },
      {
        t: "list",
        items: [
          "只有指向完全相同 Peer 的连接才能复用。判断标准包括：IP:port、scheme、SNI、客户端证书、是否校验证书、是否校验主机名、`alternative_cn` 与代理设置。",
          "想对某个 Peer 关闭复用，把使用它的请求的 `idle_timeout` 设为 0 秒即可。",
          "请求过程中发生错误的连接会被标记为不可复用。",
        ],
      },
      {
        t: "note",
        title: "0.9.0 的连接池",
        text: "连接池经过重写：分片存储加上真正的全局 LRU，修掉了陈旧条目与竞态窗口，空闲连接驱逐在各 worker 之间保持一致。",
      },
    ],
  },
  {
    id: "ctx",
    no: "05",
    title: "用 CTX 共享状态",
    latin: "CONTEXT",
    minutes: 4,
    lede: "不同阶段的过滤器并不直接调用彼此。要传递信息，就为 ProxyHttp 定义一个 CTX 类型：每个请求拥有一个对象，所有过滤器都能读写它，请求结束时销毁。",
    blocks: [
      {
        t: "code",
        lang: "rust",
        label: "在 request_filter 里打标，在 upstream_peer 里分流",
        code: `pub struct MyProxy;

pub struct MyCtx {
    beta_user: bool,
}

fn check_beta_user(req: &RequestHeader) -> bool {
    req.headers.get("beta-flag").is_some()
}

#[async_trait]
impl ProxyHttp for MyProxy {
    type CTX = MyCtx;
    fn new_ctx(&self) -> Self::CTX {
        MyCtx { beta_user: false }
    }

    async fn request_filter(&self, session: &mut Session, ctx: &mut Self::CTX) -> Result<bool> {
        ctx.beta_user = check_beta_user(session.req_header());
        Ok(false)
    }

    async fn upstream_peer(&self, _session: &mut Session, ctx: &mut Self::CTX) -> Result<Box<HttpPeer>> {
        let addr = if ctx.beta_user { ("1.0.0.1", 443) } else { ("1.1.1.1", 443) };
        Ok(Box::new(HttpPeer::new(addr, true, "one.one.one.one".to_string())?))
    }
}`,
      },
      {
        t: "h",
        text: "跨请求共享状态",
      },
      {
        t: "p",
        text: "在请求之间共享计数器、缓存或其他资源不需要特殊机制：在服务结构体里放字段，或者使用 `Arc`、`static`、`Mutex` 与原子类型都可以。因为会被并发访问，可变状态需要加锁或使用原子操作。",
      },
      {
        t: "code",
        lang: "rust",
        label: "计数器",
        code: `static REQ_COUNTER: Mutex<usize> = Mutex::new(0);

pub struct MyProxy {
    beta_counter: Mutex<usize>, // AtomicUsize 也可以
}`,
      },
      {
        t: "note",
        title: "完整示例",
        text: "ctx.rs 示例在 pingora-proxy/examples/ 下，可以用 RUST_LOG=INFO cargo run --example ctx 运行。",
      },
    ],
  },
  {
    id: "errors",
    no: "06",
    title: "把错误说清楚",
    latin: "ERRORS",
    minutes: 4,
    lede: "pingora-error 导出贯穿所有 crate 的自定义 Result 与 Error。Error 包装任意错误类型，并允许标记来源、附加自定义上下文。",
    blocks: [
      {
        t: "p",
        text: "每个错误有一个类型（例如 `ConnectionClosed`）、一个来源（`Upstream`、`Downstream` 或 `Internal`），以及可选的因果链与上下文字符串。",
      },
      {
        t: "table",
        head: ["API", "用途"],
        rows: [
          ["`Error::explain(etype, context)`", "新建带类型与说明的错误"],
          ["`Error::because(etype, context, cause)`", "包装已有错误并补充说明"],
          ["`explain_err` / `or_err`", "在 Result 上替换或包装错误"],
          ["`new_in` / `new_up` / `new_down`", "指定来源，创建最小错误"],
        ],
      },
      {
        t: "code",
        lang: "rust",
        label: "校验请求头并映射为 400",
        code: `fn validate_req_header(req: &RequestHeader) -> Result<()> {
    req.headers
        .get(http::header::HOST)
        .ok_or_else(|| Error::explain(InvalidHTTPHeader, "No host header detected"))
}

impl MyServer {
    pub async fn handle_request_filter(&self, session: &mut Session, _ctx: &mut CTX) -> Result<bool> {
        validate_req_header(session.req_header())
            .or_err(HTTPStatus(400), "Missing required headers")?;
        Ok(true)
    }
}`,
      },
      {
        t: "p",
        text: "`validate_req_header` 在缺少 Host 时用 `Error::explain` 创建错误；外层通过 `or_err` 把它包装成 `HTTPStatus(400)`。最终，默认的 `fail_to_proxy()` 会记录错误链，并向客户端返回 400 响应。",
      },
      {
        t: "h",
        text: "重试标记",
      },
      {
        t: "p",
        text: "错误可以通过 `set_retry(true)` 变为可重试。新创建的错误默认继承直接原因的重试状态；如果没有原因，则视为不可重试。有些错误只在复用连接上可重试，用来处理远端已经关闭了那条被复用连接的情况。",
      },
    ],
  },
  {
    id: "takeover",
    no: "07",
    title: "接管请求：路由、改写与观测",
    latin: "CONTROL",
    minutes: 5,
    lede: "路由、改写、拒绝与观测都不需要配置 DSL——在对应的阶段写普通 Rust 代码即可。",
    blocks: [
      { t: "h", text: "按路径路由" },
      {
        t: "code",
        lang: "rust",
        label: "全部交给 upstream_peer",
        code: `async fn upstream_peer(&self, session: &mut Session, _ctx: &mut Self::CTX) -> Result<Box<HttpPeer>> {
    let addr = if session.req_header().uri.path().starts_with("/family/") {
        ("1.0.0.1", 443)
    } else {
        ("1.1.1.1", 443)
    };
    info!("connecting to {addr:?}");
    Ok(Box::new(HttpPeer::new(addr, true, "one.one.one.one".to_string())?))
}`,
      },
      { t: "h", text: "改写响应头" },
      {
        t: "code",
        lang: "rust",
        label: "替换 Server 并移除 alt-svc",
        code: `async fn response_filter(
    &self,
    _session: &mut Session,
    upstream_response: &mut ResponseHeader,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    upstream_response.insert_header("Server", "MyGateway").unwrap();
    upstream_response.remove_header("alt-svc"); // 因为暂不支持 h3
    Ok(())
}`,
      },
      { t: "h", text: "写回错误页" },
      {
        t: "p",
        text: "在 `request_filter()` 里判断条件，调用 `session.respond_error(403).await` 并返回 `Ok(true)`，请求就不会继续前往后端。",
      },
      { t: "h", text: "访问日志与指标" },
      {
        t: "code",
        lang: "rust",
        label: "logging() 与 Prometheus 服务",
        code: `async fn logging(&self, session: &mut Session, _e: Option<&Error>, ctx: &mut Self::CTX) {
    let response_code = session.response_written().map_or(0, |r| r.status.as_u16());
    info!("{} response code: {response_code}", self.request_summary(session, ctx));
    self.req_metric.inc();
}

// main() 中：挂载一个独立的指标端口
let mut prometheus_service_http = pingora_prometheus::prometheus_http_service();
prometheus_service_http.add_tcp("127.0.0.1:6192");
my_server.add_service(prometheus_service_http);`,
      },
      {
        t: "note",
        title: "0.9.0 的拆分",
        text: "Prometheus 集成已从 pingora-core 移到独立的 pingora-prometheus crate，成为可选能力。",
      },
    ],
  },
  {
    id: "operations",
    no: "08",
    title: "启动、停止与平滑升级",
    latin: "OPERATIONS",
    minutes: 6,
    lede: "一个 Pingora Server 就是普通的多线程进程，默认在前台运行。真正的运维能力来自它对命令行参数、信号与升级套接字的处理。",
    blocks: [
      {
        t: "table",
        head: ["参数", "作用"],
        rows: [
          ["`-d, --daemon`", "转为后台守护进程"],
          ["`-t, --test`", "测试配置后退出（开发中）"],
          ["`-c, --conf`", "配置文件路径"],
          ["`-u, --upgrade`", "平滑接管正在运行的旧实例"],
        ],
      },
      {
        t: "table",
        head: ["信号", "行为"],
        rows: [
          ["`SIGINT`", "立即退出，未完成的请求被中断"],
          ["`SIGTERM`", "优雅关停：停止接收新连接，等待进行中的请求完成"],
          ["`SIGQUIT`", "优雅升级：把监听套接字移交给新实例"],
        ],
      },
      {
        t: "code",
        lang: "yaml",
        label: "conf.yaml",
        code: `---
version: 1
threads: 2
pid_file: /tmp/load_balancer.pid
error_log: /tmp/load_balancer_err.log
upgrade_sock: /tmp/load_balancer.sock`,
      },
      { t: "h", text: "平滑升级的三步" },
      {
        t: "list",
        items: [
          "旧实例与新实例约定同一个 `upgrade_sock` 路径。",
          "用 `-u` 启动新实例：它不会立刻监听服务端口，而是先尝试从旧实例取得监听套接字。",
          "向旧实例发送 `SIGQUIT`：旧实例移交监听套接字并进入优雅关停，新实例立刻开始处理新连接。",
        ],
      },
      {
        t: "p",
        text: "平滑升级保证两件事：请求要么由旧实例处理、要么由新实例处理，不会遇到连接被拒绝；能在宽限期内完成的请求不会被中断。从客户端的视角看，监听套接字从未关闭，服务一直在运行。",
      },
      {
        t: "code",
        lang: "shell",
        label: "编译新版本后平滑接管",
        code: `pkill -SIGQUIT load_balancer && \\
RUST_LOG=INFO cargo run -- -c conf.yaml -d -u`,
      },
      { t: "h", text: "接入 systemd" },
      {
        t: "code",
        lang: "ini",
        label: "/etc/systemd/system/pingora.service",
        code: `[Service]
Type=forking
PIDFile=/run/pingora.pid
ExecStart=/bin/pingora -d -c /etc/pingora.conf
ExecReload=kill -QUIT $MAINPID
ExecReload=/bin/pingora -u -d -c /etc/pingora.conf`,
      },
      {
        t: "p",
        text: "之后只要安装新的二进制文件，再执行 `systemctl reload pingora.service`，systemd 就会完成整套平滑升级。",
      },
      { t: "h", text: "守护进程与 panic" },
      {
        t: "p",
        text: "配置为守护进程后，进程会在引导完成后转入后台，并可切换为指定的用户与组运行；`pid_file` 方便追踪后台 PID。这一过程发生在 `run_forever()` 里，因为涉及 `fork()`，此前创建的线程通常会丢失。",
      },
      {
        t: "p",
        text: "某个请求触发的 panic 不会影响其他请求或服务本身：它持有的套接字会被关闭，panic 由 Tokio 运行时捕获后忽略。可以配置 Sentry 监控 panic，但 panic 应留给意料之外的逻辑错误，而不是网络超时这类可预期的失败。",
      },
    ],
  },
  {
    id: "runtime",
    no: "09",
    title: "配置、运行时与观测",
    latin: "RUNTIME",
    minutes: 6,
    lede: "配置文件是一份 YAML 设置清单；运行时分组决定线程如何共享；Prometheus 与限流器则补齐生产环境所需的可见性与保护。",
    blocks: [
      {
        t: "table",
        head: ["配置键", "含义"],
        rows: [
          ["`version`", "配置版本，目前固定为 1"],
          ["`threads`", "每个服务的线程数；同一运行时分组的成员共享一个运行时"],
          ["`pid_file`", "PID 文件路径"],
          ["`error_log`", "错误日志文件；未设置时输出到 STDERR"],
          ["`upgrade_sock`", "升级套接字路径"],
          ["`user` / `group`", "守护进程运行身份"],
          ["`ca_file`", "根 CA 文件路径"],
          ["`upstream_keepalive_pool_size`", "每个 worker 保留的空闲后端连接数"],
          ["`work_stealing`", "是否启用工作窃取运行时，默认 true"],
        ],
      },
      { t: "h", text: "运行时分组" },
      {
        t: "p",
        text: "默认每个服务独占一个 Tokio 运行时，各自拥有工作线程池。工作负载相近的服务可以通过同名的运行时分组共享一个线程池：多个忙服务不会再各自养一批闲置 worker。",
      },
      {
        t: "code",
        lang: "rust",
        label: "两个服务共享一个运行时",
        code: `let mut server = Server::new(None).unwrap();
server.bootstrap();

// 可选；不设置时使用成员中最大的 threads
server.add_runtime_group("traffic", RuntimeGroupConf::new().threads(16));

let mut public = http_proxy_service(&server.configuration, PublicProxy);
public.add_tcp("0.0.0.0:6188");
public.set_runtime_group("traffic");

let mut internal = http_proxy_service(&server.configuration, InternalProxy);
internal.add_uds("/tmp/internal.sock", None);
internal.set_runtime_group("traffic");

server.add_service(public);
server.add_service(internal);
server.run_forever();`,
      },
      {
        t: "list",
        items: [
          "服务保留自己的名称、依赖、启动延迟与就绪状态：等待依赖的成员不会拖住同组其他成员。",
          "分组共享一个运行时与一个阻塞线程池；`max_blocking_threads` 按运行时计算，合并后共用同一份额度。",
          "分组的线程数优先取分组自身配置，其次取成员中最大的 threads；一个分组最多允许一个成员覆盖运行时选项。",
          "两个成员监听同一地址、或解析出的线程数为零，都会让服务拒绝启动并报出分组与服务名。",
        ],
      },
      { t: "h", text: "Prometheus 指标" },
      {
        t: "p",
        text: "`pingora-prometheus` 提供 Prometheus HTTP 指标服务。最简单的方式是使用静态指标，它们会自动出现在指标端点里。",
      },
      {
        t: "code",
        lang: "rust",
        label: "静态指标",
        code: `static MY_COUNTER: Lazy<IntGauge> = Lazy::new(|| {
    register_int_gauge!("my_counter", "my counter").unwrap()
});

// 挂载指标服务
let mut prometheus_service_http = pingora_prometheus::prometheus_http_service();
prometheus_service_http.add_tcp("0.0.0.0:1234");
my_server.add_service(prometheus_service_http);`,
      },
      { t: "h", text: "一个够用的限流器" },
      {
        t: "p",
        text: "`pingora-limits` 提供 `Rate`：按时间窗口统计请求速率。常见做法是为每个客户端（例如取请求头里的 appid）准备限流器，在 `request_filter()` 里检查；超过阈值时返回 429，并附上限流相关的响应头。",
      },
      {
        t: "code",
        lang: "rust",
        label: "每秒每客户端 1 次",
        code: `static RATE_LIMITER: Lazy<Rate> = Lazy::new(|| Rate::new(Duration::from_secs(1)));
static MAX_REQ_PER_SEC: isize = 1;

async fn request_filter(&self, session: &mut Session, _ctx: &mut Self::CTX) -> Result<bool> {
    let appid = match self.get_request_appid(session) {
        Some(appid) => appid,
        None => return Ok(false),
    };

    let curr_window_requests = RATE_LIMITER.observe(&appid, 1);
    if curr_window_requests > MAX_REQ_PER_SEC {
        let mut header = ResponseHeader::build(429, None).unwrap();
        header.insert_header("X-Rate-Limit-Limit", MAX_REQ_PER_SEC.to_string()).unwrap();
        header.insert_header("X-Rate-Limit-Remaining", "0").unwrap();
        header.insert_header("X-Rate-Limit-Reset", "1").unwrap();
        session.set_keepalive(None);
        session.write_response_header(Box::new(header), true).await?;
        return Ok(true);
    }
    Ok(false)
}`,
      },
    ],
  },
  {
    id: "internals",
    no: "10",
    title: "内部机制：连接如何被接住",
    latin: "INTERNALS",
    minutes: 4,
    lede: "理解 Pingora 的内部结构，能帮你判断该在 Server、Service 还是 ProxyHttp 层解决问题。",
    blocks: [
      {
        t: "p",
        text: "Pingora 系统从启动一个 Server 开始。Server 负责启动多个 Service，并监听终止事件，随后把事件传播给这些 Service。Server 本身并没有“代理”的概念，它只认识 Service；每个 Service 绑定一种协议与一组选项。",
      },
      {
        t: "list",
        items: [
          "除了监听端口的服务，还有只做事情的 background service，例如健康检查与后台任务。",
          "默认每个 Service 拥有独立的线程池（Tokio 运行时），worker 线程不跨服务共享；加入运行时分组后则共享同一个运行时。",
          "运行时可以是工作窃取（Tokio 默认），也可以是非工作窃取的多个隔离单线程运行时。",
        ],
      },
      {
        t: "p",
        text: "启动时，每个 Service 得到一组下游端点：一个服务可以监听多个地址，并携带各自的 TLS 设置。这些端点被转换为监听套接字（TransportStack），每个 TransportStack 被分配为该服务执行器中的一个异步任务。",
      },
      {
        t: "p",
        text: "每个传入连接由一个独立的任务处理：先完成握手（UninitStream::handshake），再交给 Service::handle_event()，最后进入应用的 process_new()。连接只要还有新事件就会保持打开，并在可以复用时再次进入处理循环。",
      },
      {
        t: "note",
        title: "代理只是应用",
        text: "在 Server 眼里，HttpProxy 只是实现了 ServerApp 的一个 Service。理解了这一层，就能明白为什么自定义 Service 与 ProxyHttp 可以共存于同一个进程。",
      },
    ],
  },
];
