import { Reveal } from "./Section";

const figures = [
  { value: "4", label: "TLS 后端", note: "OpenSSL · BoringSSL · s2n-tls · rustls" },
  { value: "15", label: "代理阶段", note: "从 early_request_filter 到 logging" },
  { value: "24", label: "工作区 crate", note: "同一条 0.9.0 版本线" },
  { value: "0", label: "停机升级", note: "监听套接字在实例间平稳移交" },
];

export function NumbersBand() {
  return (
    <section className="numbers" aria-label="生产规模与关键数字">
      <div className="container">
        <div className="numbers__hero">
          <div className="numbers__lead">
            <p className="kicker kicker--dark">
              <i aria-hidden="true" />
              CLOUDFLARE PRODUCTION
            </p>
            <p className="numbers__big" aria-label="每秒超过 4000 万个请求">
              <span className="numbers__value">40,000,000</span>
              <span className="numbers__suffix">+</span>
              <span className="numbers__unit">requests / second</span>
            </p>
          </div>
          <Reveal className="numbers__note">
            <p className="numbers__quote">
              在 Cloudflare 的生产网络里，Pingora 已经连续运行多年，每秒承载超过 4000
              万个互联网请求。
            </p>
            <p className="numbers__sub">
              这不是实验室里的峰值。它每天面对真实流量、真实故障与真实升级——也因此长出了连接池、健康检查与平滑重载这些务实的部件。
            </p>
          </Reveal>
        </div>

        <dl className="numbers__grid">
          {figures.map((figure, index) => (
            <Reveal key={figure.label} className="figures__item" delay={index * 80}>
              <dt>{figure.label}</dt>
              <dd>
                <span className="figures__value">{figure.value}</span>
                <span className="figures__note">{figure.note}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
