export type QuickTab = {
  id: string;
  label: string;
  hint: string;
  lang: "rust" | "toml" | "yaml" | "shell";
  code: string;
};

export const quickTabs: QuickTab[] = [
  {
    id: "main",
    label: "src/main.rs",
    hint: "一个轮询负载均衡器",
    lang: "rust",
    code: `use async_trait::async_trait;
use pingora::prelude::*;
use std::{sync::Arc, time::Duration};

pub struct LB(Arc<LoadBalancer<RoundRobin>>);

#[async_trait]
impl ProxyHttp for LB {
    type CTX = ();
    fn new_ctx(&self) -> Self::CTX {}

    async fn upstream_peer(
        &self,
        _session: &mut Session,
        _ctx: &mut Self::CTX,
    ) -> Result<Box<HttpPeer>> {
        let upstream = self.0.select(b"", 256).unwrap();
        println!("upstream peer is: {upstream:?}");

        // 1.1.1.1 与 1.0.0.1 使用 HTTPS，SNI 需与证书匹配
        let peer = Box::new(HttpPeer::new(upstream, true, "one.one.one.one".to_string())?);
        Ok(peer)
    }

    async fn upstream_request_filter(
        &self,
        _session: &mut Session,
        upstream_request: &mut RequestHeader,
        _ctx: &mut Self::CTX,
    ) -> Result<()> {
        upstream_request.insert_header("Host", "one.one.one.one").unwrap();
        Ok(())
    }
}

fn main() {
    let mut my_server = Server::new(Some(Opt::parse_args())).unwrap();
    my_server.bootstrap();

    // 127.0.0.1:343 是一个故意不可达的后端
    let mut upstreams =
        LoadBalancer::try_from_iter(["1.1.1.1:443", "1.0.0.1:443", "127.0.0.1:343"]).unwrap();

    let hc = TcpHealthCheck::new();
    upstreams.set_health_check(hc);
    upstreams.health_check_frequency = Some(Duration::from_secs(1));

    let background = background_service("health check", upstreams);
    let upstreams = background.task();

    let mut lb = http_proxy_service(&my_server.configuration, LB(upstreams));
    lb.add_tcp("0.0.0.0:6188");

    my_server.add_service(background);
    my_server.add_service(lb);
    my_server.run_forever();
}`,
  },
  {
    id: "cargo",
    label: "Cargo.toml",
    hint: "只需要两个依赖",
    lang: "toml",
    code: `[dependencies]
async-trait = "0.1"
pingora = { version = "0.9.0", features = ["openssl", "lb"] }`,
  },
  {
    id: "conf",
    label: "conf.yaml",
    hint: "线程、日志与升级套接字",
    lang: "yaml",
    code: `---
version: 1
threads: 2
pid_file: /tmp/load_balancer.pid
error_log: /tmp/load_balancer_err.log
upgrade_sock: /tmp/load_balancer.sock`,
  },
  {
    id: "run",
    label: "终端",
    hint: "运行、测试与平滑升级",
    lang: "shell",
    code: `# 创建项目并启动
cargo new load_balancer && cd load_balancer
cargo run

# 发几个请求，观察后端交替出现
curl 127.0.0.1:6188 -svo /dev/null

# 读取配置并在后台运行
RUST_LOG=INFO cargo run -- -c conf.yaml -d

# 重新编译后，不停服地交给新实例
pkill -SIGQUIT load_balancer && \\
RUST_LOG=INFO cargo run -- -c conf.yaml -d -u`,
  },
];

export const quickSteps = [
  {
    no: "01",
    title: "建一个空项目",
    body: "cargo new load_balancer，然后加入 async-trait 与 pingora，feature 选择 openssl 与 lb。",
  },
  {
    no: "02",
    title: "写一个 ProxyHttp",
    body: "实现 upstream_peer() 从 LoadBalancer<RoundRobin> 选后端；再用 upstream_request_filter() 补上 Host 头。",
  },
  {
    no: "03",
    title: "交给 Server 托管",
    body: "把 LB 包进 http_proxy_service()，监听 0.0.0.0:6188，加入 Server 后 run_forever()。",
  },
  {
    no: "04",
    title: "加上健康检查与升级",
    body: "为 LoadBalancer 设置 TcpHealthCheck 并把健康检查放进 background_service；用 Opt::parse_args() 接管命令行。",
  },
];

export const quickExtras = [
  {
    title: "改连自己的后端",
    body: "把 LoadBalancer::try_from_iter 里的地址换成你的服务。若是明文 HTTP 后端，构造 HttpPeer 时把 tls 设为 false、SNI 传空字符串，并按需调整 Host 头。",
    code: `let upstreams = LoadBalancer::try_from_iter(["127.0.0.1:9000", "127.0.0.1:9001"]).unwrap();

let peer = Box::new(HttpPeer::new(upstream, false, String::new())?);`,
  },
  {
    title: "后台运行与优雅关停",
    body: "传入 -d 即可转入后台。向进程发送 SIGTERM 会触发优雅关停：不再接收新请求，并尽量完成进行中的请求。",
    code: `cargo run -- -d
pkill -SIGTERM load_balancer`,
  },
];

export const systemFacts = [
  { label: "Linux", value: "Tier 1 支持" },
  { label: "macOS / Unix", value: "尽力支持" },
  { label: "Windows", value: "社区支持" },
  { label: "x86_64 / aarch64", value: "Tier 1 架构" },
  { label: "Rust", value: "1.85+ MSRV" },
  { label: "构建依赖", value: "Clang · Perl 5" },
];
