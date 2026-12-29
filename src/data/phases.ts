export type PhaseGroup = "ingress" | "route" | "relay" | "ending";

export type Phase = {
  id: string;
  name: string;
  title: string;
  group: PhaseGroup;
  badge: "必选" | "可选" | "feature" | "默认实现";
  summary: string;
  points: string[];
  code: string;
};

export const phaseGroups: { id: PhaseGroup; label: string; latin: string; note: string }[] = [
  { id: "ingress", label: "准入", latin: "INGRESS", note: "读到请求头之后，决定是否放行" },
  {
    id: "route",
    label: "选路与连接",
    latin: "ROUTE & CONNECT",
    note: "挑一个后端，把连接握在手里",
  },
  { id: "relay", label: "去程与回程", latin: "RELAY", note: "请求头、请求体、响应依次穿过" },
  { id: "ending", label: "出错与收尾", latin: "ERROR & CLOSE", note: "兜住错误，写下最后一行日志" },
];

export const phases: Phase[] = [
  {
    id: "early_request_filter",
    name: "early_request_filter",
    title: "风暴前的第一道闸",
    group: "ingress",
    badge: "可选",
    summary:
      "每个请求经过的第一个阶段。它在下游模块与 request_filter() 之前执行，用来对模块行为做更细粒度的控制。",
    points: [
      "紧接着这个阶段，代理会调用 should_handle_downstream_abandonment()，决定是否接管“客户端提前离开、响应仍在生成”的情况；默认不接管。",
      "适合在这里初始化与下游模块相关的 CTX 状态，或在其他逻辑之前改写请求头。",
    ],
    code: `async fn early_request_filter(
    &self,
    _session: &mut Session,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    Ok(())
}`,
  },
  {
    id: "early_request_body_filter",
    name: "early_request_body_filter",
    title: "先收齐，再选路",
    group: "ingress",
    badge: "feature",
    summary:
      "当 early_request_body_buffer_limit() 返回一个上限时，代理会在选定后端之前读完整段请求体，并逐块交给这个过滤器。",
    points: [
      "适合必须发生在头部过滤之前的处理，例如流式解压；缓冲完成后可在 request_filter() 里通过 session.get_buffered_body() 读取。",
      "需要 cargo feature early_body_buffer，并可用 early_request_body_buffer_timeout() 限定整个缓冲阶段的时限。修改或丢弃数据块后，要同步 Content-Length 与 Transfer-Encoding。",
    ],
    code: `fn early_request_body_buffer_limit(&self) -> Option<usize> {
    Some(1024 * 1024) // 1 MiB 以内，先在内存里收齐
}`,
  },
  {
    id: "request_filter",
    name: "request_filter",
    title: "校验、限流与短路",
    group: "ingress",
    badge: "可选",
    summary:
      "常用于校验请求输入、限流以及初始化请求级的 CTX。返回 Ok(true) 表示响应已经写好，代理不再继续。",
    points: [
      "可以直接调用 session.respond_error(403).await，写回错误页并短路请求。",
      "开启 early_body_buffer 后，完整请求体已可通过 session.get_buffered_body() 获取；也可以在这里用 set_buffered_body() 替换。",
    ],
    code: `async fn request_filter(&self, session: &mut Session, _ctx: &mut Self::CTX) -> Result<bool> {
    if session.req_header().uri.path().starts_with("/login") && !check_login(session) {
        let _ = session.respond_error(403).await;
        return Ok(true); // 响应已写完
    }
    Ok(false)
}`,
  },
  {
    id: "proxy_upstream_filter",
    name: "proxy_upstream_filter",
    title: "继续，还是就此止步",
    group: "ingress",
    badge: "可选",
    summary:
      "决定这个请求是否还要去后端取响应。返回 false 会在默认实现里短路为 502，也可以换成自己的响应。",
    points: ["在真正选路之前做最后一次放行判断，例如灰度开关、流量染色或维护模式。"],
    code: `async fn proxy_upstream_filter(
    &self,
    _session: &mut Session,
    _ctx: &mut Self::CTX,
) -> Result<bool> {
    Ok(true) // true：继续请求后端
}`,
  },
  {
    id: "upstream_peer",
    name: "upstream_peer",
    title: "唯一的必答题",
    group: "route",
    badge: "必选",
    summary: "决定连哪个后端、怎么连：DNS、哈希、轮询或任意业务规则，都在这里收敛成一个 HttpPeer。",
    points: [
      "返回的 HttpPeer 包含地址、scheme、SNI、证书校验、超时与 TLS 选项。",
      "若上一次连接失败并被标记为可重试，这个阶段会再次被调用——可以回到同一个后端，也可以故障转移到另一个。",
    ],
    code: `async fn upstream_peer(&self, _session: &mut Session, _ctx: &mut Self::CTX) -> Result<Box<HttpPeer>> {
    let upstream = self.0.select(b"", 256).unwrap();
    println!("upstream peer is: {upstream:?}");
    let peer = Box::new(HttpPeer::new(upstream, true, "one.one.one.one".to_string())?);
    Ok(peer)
}`,
  },
  {
    id: "connected_to_upstream",
    name: "connected_to_upstream",
    title: "握手的回执",
    group: "route",
    badge: "可选",
    summary: "与后端成功建立连接后执行。往返时延（RTT）、TLS 套件等连接信息会在这一站交给应用。",
    points: ["常用于日志与指标打点，也可以作为首字节时间统计的起点。"],
    code: `async fn connected_to_upstream(
    &self,
    _session: &mut Session,
    _reused: bool,
    _peer: &HttpPeer,
    _digest: Option<&Digest>,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    Ok(())
}`,
  },
  {
    id: "fail_to_connect",
    name: "fail_to_connect",
    title: "连不上时，把决定权留下",
    group: "route",
    badge: "可选",
    summary:
      "连接后端失败时触发，是 connected_to_upstream 的反面。可以上报错误，也可以用 e.set_retry(true) 标记为可重试。",
    points: [
      "标记为可重试后，upstream_peer() 会再次被调用；此时可以换一个后端，实现故障转移。",
      "走到这一站时还没有任何字节发往后端，因此重试相对安全。",
    ],
    code: `fn fail_to_connect(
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
}`,
  },
  {
    id: "upstream_request_filter",
    name: "upstream_request_filter",
    title: "出门前的最后一次整理",
    group: "relay",
    badge: "可选",
    summary: "请求发往后端之前，在这里修改请求头。从 Host、鉴权到转发头，都归你管。",
    points: [
      "默认情况下，逐跳（hop-by-hop）请求头以及被 Connection 点名的字段会被剥离。",
      "阶段结束后，请求头会写往后端连接；随后代理进入双工模式，同时转发请求体与响应。",
    ],
    code: `async fn upstream_request_filter(
    &self,
    _session: &mut Session,
    upstream_request: &mut RequestHeader,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    upstream_request.insert_header("Host", "one.one.one.one").unwrap();
    Ok(())
}`,
  },
  {
    id: "request_body_filter",
    name: "request_body_filter",
    title: "每一块请求体，都可以过手",
    group: "relay",
    badge: "可选",
    summary: "请求体每收到一块就触发一次，随转发流式执行。可以就地改写，也可以把这一块置空丢弃。",
    points: [
      "在 upstream_peer() 与连接建立之后运行；如果需要先看到完整请求体，请改用 early_body_buffer 的缓冲路径。",
    ],
    code: `async fn request_body_filter(
    &self,
    _session: &mut Session,
    _body: &mut Option<Bytes>,
    _end_of_stream: bool,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    // 就地处理这一块请求体
    Ok(())
}`,
  },
  {
    id: "adjust_upstream_modules",
    name: "adjust_upstream_modules",
    title: "在压缩之前插一句话",
    group: "relay",
    badge: "feature",
    summary:
      "后端响应头到达、源站模块（例如 upstream_compression）处理它之前触发，用于按响应头配置模块行为，比如为字典压缩指定字典。",
    points: [
      "需要 cargo feature upstream_modules。响应头在这里是不可变引用；要修改响应头本身，请使用 upstream_response_filter()。",
    ],
    code: `async fn adjust_upstream_modules(
    &self,
    _session: &mut Session,
    _upstream_response: &ResponseHeader,
    _end_of_stream: bool,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    Ok(())
}`,
  },
  {
    id: "upstream_response_filter",
    name: "upstream_response_filter",
    title: "回程的第一站",
    group: "relay",
    badge: "可选",
    summary: "收到后端响应头、响应体或 trailer 之后触发，在写入 HTTP 缓存与下发之前修改它们。",
    points: [
      "同名还有 upstream_response_body_filter() 与 upstream_response_trailer_filter()，分别处理响应体块与 trailer。",
      "这里的改动会影响写入 HTTP 缓存的内容，因为它发生在缓存之前。",
    ],
    code: `async fn upstream_response_filter(
    &self,
    _session: &mut Session,
    _upstream_response: &mut ResponseHeader,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    Ok(())
}`,
  },
  {
    id: "response_filter",
    name: "response_filter",
    title: "写给客户端之前",
    group: "relay",
    badge: "可选",
    summary: "响应头、响应体或 trailer 已准备好发往下游时触发，是发送前的最后一次改写机会。",
    points: [
      "常见用法：替换 Server 头、移除不支持的 alt-svc。",
      "对应的 body 与 trailer 版本是 response_body_filter() 与 response_trailer_filter()。",
    ],
    code: `async fn response_filter(
    &self,
    _session: &mut Session,
    upstream_response: &mut ResponseHeader,
    _ctx: &mut Self::CTX,
) -> Result<()> {
    upstream_response.insert_header("Server", "MyGateway").unwrap();
    upstream_response.remove_header("alt-svc");
    Ok(())
}`,
  },
  {
    id: "error_while_proxy",
    name: "error_while_proxy",
    title: "已经连上之后的错误",
    group: "ending",
    badge: "默认实现",
    summary:
      "连接建立之后的代理错误会进入这里。若连接是复用的、HTTP 方法又是幂等的，就可以标记重试。",
    points: [
      "默认实现会为幂等方法、且重试缓冲仍完整的复用连接错误设置重试；其余情况交给 fail_to_proxy()。",
    ],
    code: `fn error_while_proxy(
    &self,
    peer: &HttpPeer,
    _session: &mut Session,
    e: Box<Error>,
    _ctx: &mut Self::CTX,
    _client_reused: bool,
) -> Box<Error> {
    e.more_context(format!("Peer: {peer}"))
}`,
  },
  {
    id: "fail_to_proxy",
    name: "fail_to_proxy",
    title: "兜底的错误页",
    group: "ending",
    badge: "默认实现",
    summary: "前面任一阶段返回 Err 都会来到这里。通常在这里记录错误，并向客户端写回错误响应。",
    points: [
      "默认实现会按错误来源与类型返回 502、504、400 等状态码；request_summary() 会随错误日志一起输出请求摘要。",
      "suppress_error_log() 可以过滤不想写入错误日志的噪声错误，但错误依然会到达 logging()。",
    ],
    code: `async fn fail_to_proxy(&self, session: &mut Session, e: &Error, _ctx: &mut Self::CTX) -> FailToProxy {
    error!("proxy error: {e}");
    let code = if e.esource() == &ErrorSource::Upstream { 502 } else { 500 };
    let _ = session.respond_error(code).await;
    FailToProxy { error_code: code, can_reuse_downstream: false }
}`,
  },
  {
    id: "logging",
    name: "logging",
    title: "每个请求都会到这里",
    group: "ending",
    badge: "可选",
    summary:
      "请求结束（无论成功还是出错）之后、资源释放之前的最后一站。访问日志、指标与收尾清理都在这里完成。",
    points: [
      "session.response_written() 可以拿到已经写给客户端的状态码；请求摘要可通过 self.request_summary(session, ctx) 生成。",
    ],
    code: `async fn logging(&self, session: &mut Session, _e: Option<&Error>, ctx: &mut Self::CTX) {
    let code = session.response_written().map_or(0, |r| r.status.as_u16());
    info!("{} response code: {code}", self.request_summary(session, ctx));
}`,
  },
];

export const phaseCallbacks = [
  { name: "request_summary()", desc: "自定义写入错误日志的请求摘要" },
  { name: "suppress_error_log()", desc: "过滤不希望记录的错误" },
  { name: "should_handle_downstream_abandonment()", desc: "是否接管提前离开的客户端" },
  { name: "downstream_abandoned_during_cache_fill()", desc: "缓存填充期间下游离开的通知" },
  { name: "suppress_proxy_warn_log()", desc: "实验性：过滤代理警告日志" },
];
