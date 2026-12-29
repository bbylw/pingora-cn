import { Reveal, SectionHeader } from "./Section";

const pillars = [
  {
    no: "01",
    latin: "MEMORY SAFETY",
    title: "把一整类缺陷挡在编译期",
    body: "用内存安全的 Rust 取代 C/C++ 网络服务，把缓冲区溢出、释放后使用等缺陷挡在编译期之外。0.9.0 又系统性地加固了 HTTP 解析与成帧边界。",
  },
  {
    no: "02",
    latin: "ASYNC PERFORMANCE",
    title: "每秒四千万个请求的日常",
    body: "异步 Rust、HTTP/1 与 HTTP/2 端到端代理、连接池复用与零停机升级。这些不是基准测试里的选项，而是 Cloudflare 生产网络里运转多年的日常。",
  },
  {
    no: "03",
    latin: "PROGRAMMABLE BY DESIGN",
    title: "把控制权交还给开发者",
    body: "从 TLS 后端选型、负载均衡、故障转移到路由与可观测性，代理的每个阶段都是可以重写的 trait 方法，而不是被配置文件框住的几个开关。",
  },
];

const capabilities = [
  "异步 Rust",
  "HTTP/1 与 HTTP/2 端到端代理",
  "OpenSSL · BoringSSL · s2n-tls · rustls",
  "gRPC 与 WebSocket",
  "平滑重载与升级",
  "自定义负载均衡和故障转移",
  "可观测性",
];

export function Ethos() {
  return (
    <section className="section ethos" id="ethos">
      <div className="container">
        <SectionHeader
          index="01"
          latin="WHY PINGORA"
          title={
            <>
              三件值得<span className="serif-em">重写</span>的事
            </>
          }
          lede="Pingora 诞生于 Cloudflare 对旧有代理栈的重新思考：当流量规模、安全压力与定制需求同时逼近极限，与其继续给旧代码打补丁，不如换一种语言与架构，从头写一个为可编程而生的框架。"
        />

        <div className="pillars">
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.no} className="pillar" delay={index * 90}>
              <div className="pillar__top">
                <span className="pillar__no">{pillar.no}</span>
                <span className="pillar__latin">{pillar.latin}</span>
              </div>
              <h3 className="pillar__title">{pillar.title}</h3>
              <p className="pillar__body">{pillar.body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="capability-strip">
          <span className="capability-strip__label">能力清单</span>
          <ul>
            {capabilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
