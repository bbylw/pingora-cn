import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "../lib/hooks";

type Route = "A" | "B";
type LedgerEntry = { no: number; path: string; route: Route; status: 200 };

const PATHS = [
  "/cdn-cgi/trace",
  "/api/v1/zones",
  "/dns-query?name=example.com",
  "/robots.txt",
  "/api/v2/status",
  "/cdn-cgi/speculation",
];

const initialLedger: LedgerEntry[] = [
  { no: 2048, path: "/cdn-cgi/trace", route: "B", status: 200 },
  { no: 2047, path: "/api/v1/zones", route: "A", status: 200 },
  { no: 2046, path: "/dns-query?name=example.com", route: "B", status: 200 },
];

export function Switchyard() {
  const reduced = useReducedMotion();
  const { ref: figureRef, inView } = useInView<HTMLDivElement>({ threshold: 0.05 });
  const pathA = useRef<SVGPathElement | null>(null);
  const pathB = useRef<SVGPathElement | null>(null);
  const tokenA = useRef<SVGGElement | null>(null);
  const tokenB = useRef<SVGGElement | null>(null);
  const blade = useRef<SVGLineElement | null>(null);
  const seqRef = useRef(2049);
  const pathIndexRef = useRef(0);

  const [counts, setCounts] = useState({ A: 1024, B: 1023 });
  const [ledger, setLedger] = useState<LedgerEntry[]>(initialLedger);

  useEffect(() => {
    const a = pathA.current;
    const b = pathB.current;
    if (!a || !b) return;

    const place = (token: SVGGElement | null, path: SVGPathElement, progress: number) => {
      if (!token) return;
      const length = path.getTotalLength();
      const point = path.getPointAtLength(length * Math.min(1, Math.max(0, progress)));
      token.setAttribute("transform", `translate(${point.x - 27} ${point.y - 11})`);
    };

    if (reduced) {
      place(tokenA.current, a, 0.64);
      place(tokenB.current, b, 0.64);
      if (blade.current) blade.current.style.transform = "rotate(0deg)";
      return;
    }

    let frame = 0;
    const duration = 3400;
    const tokens: {
      route: Route;
      offset: number;
      path: SVGPathElement;
      node: SVGGElement | null;
    }[] = [
      { route: "A", offset: 0, path: a, node: tokenA.current },
      { route: "B", offset: 0.5, path: b, node: tokenB.current },
    ];
    const start = performance.now();
    let lastProgress: Record<Route, number> = { A: 1, B: 1 };

    const tick = (now: number) => {
      let approaching: Route | null = null;
      let nearest = 0;

      for (const token of tokens) {
        const raw = ((now - start) / duration + token.offset) % 1;
        place(token.node, token.path, raw);

        if (raw < lastProgress[token.route] && now > start + 200) {
          const entry: LedgerEntry = {
            no: seqRef.current++,
            path: PATHS[pathIndexRef.current++ % PATHS.length] ?? PATHS[0]!,
            route: token.route,
            status: 200,
          };
          setLedger((prev) => [entry, ...prev].slice(0, 4));
          setCounts((prev) =>
            token.route === "A" ? { ...prev, A: prev.A + 1 } : { ...prev, B: prev.B + 1 },
          );
        }
        lastProgress[token.route] = raw;

        if (raw > 0.3 && raw < 0.66) {
          const closeness = 1 - Math.abs(raw - 0.47);
          if (closeness > nearest) {
            nearest = closeness;
            approaching = token.route;
          }
        }
      }

      if (blade.current && approaching) {
        blade.current.style.transform = `rotate(${approaching === "A" ? -24 : 24}deg)`;
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [reduced, inView]);

  const ledgerVisible = reduced ? ledger : ledger.slice(0, 3);

  return (
    <div className="switchyard" ref={figureRef}>
      <div className="switchyard__head">
        <span className="switchyard__title">道岔调度示意</span>
        <span className="switchyard__meta">
          <i aria-hidden="true" />
          ROUND ROBIN · LIVE
        </span>
      </div>

      <figure
        className="switchyard__figure"
        aria-label="请求从客户端进入 Pingora，按轮询依次被送往两个后端的示意图"
      >
        <svg viewBox="0 0 460 620" role="img" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="yard-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M20 0H0V20"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.4"
                opacity="0.16"
              />
            </pattern>
          </defs>
          <rect x="0" y="0" width="460" height="620" fill="url(#yard-grid)" className="yard-grid" />

          {/* client */}
          <text x="230" y="30" textAnchor="middle" className="svg-kicker">
            CLIENT · :443
          </text>
          <rect x="174" y="42" width="112" height="26" rx="1.5" className="svg-chip" />
          <text x="230" y="59" textAnchor="middle" className="svg-mono">
            curl :6188
          </text>

          {/* trunk */}
          <path d="M230 68 V168" className="track" />
          <path d="M230 252 V300" className="track" />
          {[84, 100, 116, 132, 148, 164, 268, 284].map((y) => (
            <line key={y} x1="224" y1={y} x2="236" y2={y} className="sleeper" />
          ))}

          {/* interlocking tower */}
          <path d="M230 162 L302 210 L230 258 L158 210 Z" className="tower" />
          <path d="M230 172 L290 210 L230 248 L170 210 Z" className="tower-inner" />
          <text x="230" y="205" textAnchor="middle" className="svg-tower">
            PINGORA
          </text>
          <text x="230" y="221" textAnchor="middle" className="svg-tower-sub">
            proxy · 0.9.0
          </text>

          {/* switch node */}
          <circle cx="230" cy="300" r="5.5" className="switch-node" />
          <line ref={blade} x1="230" y1="300" x2="230" y2="330" className="switch-blade" />

          {/* branches */}
          <path
            ref={pathA}
            d="M230 300 C 230 348, 118 338, 118 392 L 118 520"
            className="track track--route"
          />
          <path
            ref={pathB}
            d="M230 300 C 230 348, 342 338, 342 392 L 342 520"
            className="track track--route"
          />
          {[412, 430, 448, 466, 484, 502].map((y) => (
            <g key={y}>
              <line x1="112" y1={y} x2="124" y2={y} className="sleeper" />
              <line x1="336" y1={y} x2="348" y2={y} className="sleeper" />
            </g>
          ))}

          {/* switch annotations */}
          <text x="40" y="296" className="svg-note">
            SWITCH
          </text>
          <text x="40" y="311" className="svg-note svg-note--dim">
            轮询 · 无状态
          </text>
          <text x="420" y="296" textAnchor="end" className="svg-note">
            seq 0 → 1 → 0
          </text>

          {/* tokens */}
          <g ref={tokenA} className="yard-token">
            <rect x="0" y="0" width="54" height="22" rx="1.5" />
            <text x="27" y="15" textAnchor="middle">
              GET /
            </text>
          </g>
          <g ref={tokenB} className="yard-token">
            <rect x="0" y="0" width="54" height="22" rx="1.5" />
            <text x="27" y="15" textAnchor="middle">
              GET /
            </text>
          </g>

          {/* endpoints */}
          <g>
            <rect x="20" y="526" width="196" height="70" rx="2" className="siding" />
            <text x="34" y="548" className="svg-siding-kicker">
              01 / SIDING
            </text>
            <text x="34" y="566" className="svg-siding-addr">
              1.1.1.1:443
            </text>
            <text x="34" y="584" className="svg-siding-sub">
              TLS · one.one.one.one
            </text>
            <text x="202" y="578" textAnchor="end" className="svg-count">
              {String(counts.A).padStart(4, "0")}
            </text>
          </g>
          <g>
            <rect x="244" y="526" width="196" height="70" rx="2" className="siding" />
            <text x="258" y="548" className="svg-siding-kicker">
              02 / SIDING
            </text>
            <text x="258" y="566" className="svg-siding-addr">
              1.0.0.1:443
            </text>
            <text x="258" y="584" className="svg-siding-sub">
              TLS · one.one.one.one
            </text>
            <text x="426" y="578" textAnchor="end" className="svg-count">
              {String(counts.B).padStart(4, "0")}
            </text>
          </g>
        </svg>
      </figure>

      <div className="switchyard__ledger" aria-live="off">
        <div className="switchyard__ledger-title">
          <span>派工记录</span>
          <span className="switchyard__ledger-rule" aria-hidden="true" />
          <span>DISPATCH LOG</span>
        </div>
        <ul>
          {ledgerVisible.map((entry) => (
            <li key={entry.no}>
              <span className="ledger-no">#{String(entry.no).padStart(4, "0")}</span>
              <span className="ledger-path">{entry.path}</span>
              <span className="ledger-route">
                {entry.route === "A" ? "1.1.1.1:443" : "1.0.0.1:443"}
              </span>
              <span className="ledger-status">{entry.status} OK</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
