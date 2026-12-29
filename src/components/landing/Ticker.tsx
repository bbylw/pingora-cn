const items = [
  "OPENSSL",
  "BORINGSSL",
  "S2N-TLS",
  "RUSTLS",
  "HTTP/1.1",
  "HTTP/2",
  "GRPC",
  "WEBSOCKET",
  "PROMETHEUS",
  "CACHE",
  "LOAD BALANCER",
  "GRACEFUL UPGRADE",
  "APACHE-2.0",
  "RUST 1.85+",
];

function TickerRun({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="ticker__run" aria-hidden={hidden ? true : undefined}>
      {items.map((item) => (
        <span className="ticker__item" key={item}>
          {item}
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M6 0v12M0 6h12M1.8 1.8l8.4 8.4M10.2 1.8l-8.4 8.4" />
          </svg>
        </span>
      ))}
    </div>
  );
}

export function Ticker() {
  return (
    <div className="ticker" role="region" aria-label="支持的技术与协议">
      <div className="ticker__track">
        <TickerRun />
        <TickerRun hidden />
      </div>
    </div>
  );
}
