import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/hooks";

type Peer = {
  addr: string;
  role: string;
  down: boolean;
};

const PEERS: Peer[] = [
  { addr: "1.1.1.1:443", role: "one.one.one.one", down: false },
  { addr: "1.0.0.1:443", role: "one.one.one.one", down: false },
  { addr: "127.0.0.1:343", role: "unreachable", down: true },
];

type LogLine = {
  id: number;
  kind: "info" | "ok" | "bad";
  seq?: number;
  addr?: string;
  status?: number;
  ms?: number;
};

const INITIAL_LOG: LogLine = {
  id: 0,
  kind: "info",
};

type FailoverBenchProps = {
  variant?: "landing" | "doc";
};

export function FailoverBench({ variant = "landing" }: FailoverBenchProps) {
  const reduced = useReducedMotion();
  const [healthCheck, setHealthCheck] = useState(true);
  const [auto, setAuto] = useState(false);
  const [stats, setStats] = useState({
    seq: 0,
    ok: 0,
    failed: 0,
    selected: [0, 0, 0],
  });
  const [logs, setLogs] = useState<LogLine[]>([INITIAL_LOG]);
  const [packet, setPacket] = useState<{ id: number; peer: number; bad: boolean } | null>(null);
  const [flash, setFlash] = useState<{ id: number; peer: number; bad: boolean } | null>(null);

  const cursorRef = useRef(0);
  const seqRef = useRef(0);
  const inFlightRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const sendRef = useRef<() => void>(() => undefined);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const sendRequest = useCallback(() => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    let cursor = cursorRef.current;
    let peerIndex = cursor % PEERS.length;
    if (healthCheck) {
      for (let tries = 0; tries < PEERS.length; tries += 1) {
        const peer = PEERS[peerIndex];
        if (!peer || !peer.down) break;
        cursor = (cursor + 1) % PEERS.length;
        peerIndex = cursor;
      }
    }
    cursorRef.current = (peerIndex + 1) % PEERS.length;

    const peer = PEERS[peerIndex];
    if (!peer) {
      inFlightRef.current = false;
      return;
    }
    const bad = peer.down;
    seqRef.current += 1;
    const seq = seqRef.current;

    setPacket({ id: seq, peer: peerIndex, bad });

    const finish = () => {
      inFlightRef.current = false;
      setPacket(null);
      setStats((prev) => ({
        seq,
        ok: prev.ok + (bad ? 0 : 1),
        failed: prev.failed + (bad ? 1 : 0),
        selected: prev.selected.map((value, index) => (index === peerIndex ? value + 1 : value)),
      }));
      setFlash({ id: seq, peer: peerIndex, bad });
      setLogs((prev) =>
        [
          {
            id: seq,
            kind: bad ? ("bad" as const) : ("ok" as const),
            seq,
            addr: peer.addr,
            status: bad ? 502 : 200,
            ms: bad ? 0 : 3 + ((seq * 5) % 11),
          },
          ...prev,
        ].slice(0, 8),
      );
    };

    const delay = reduced ? 24 : 440;
    timersRef.current.push(window.setTimeout(finish, delay));
  }, [healthCheck, reduced]);

  useEffect(() => {
    sendRef.current = sendRequest;
  }, [sendRequest]);

  useEffect(() => {
    if (!auto) return;
    const interval = window.setInterval(() => sendRef.current(), 900);
    return () => window.clearInterval(interval);
  }, [auto]);

  const reset = () => {
    clearTimers();
    inFlightRef.current = false;
    cursorRef.current = 0;
    seqRef.current = 0;
    setPacket(null);
    setFlash(null);
    setAuto(false);
    setHealthCheck(true);
    setStats({ seq: 0, ok: 0, failed: 0, selected: [0, 0, 0] });
    setLogs([INITIAL_LOG]);
  };

  const inFlight = packet !== null;

  return (
    <div className={`bench bench--${variant}`}>
      <div className="bench__bar">
        <span className="bench__title">
          <span className={`live-dot ${healthCheck ? "" : "live-dot--warn"}`} aria-hidden="true" />
          Round Robin · 故障演练
          <em>示意</em>
        </span>
        <div className="bench__totals" aria-live="polite">
          <span>
            REQ <b>{stats.seq}</b>
          </span>
          <span className="is-ok">
            200 <b>{stats.ok}</b>
          </span>
          <span className={stats.failed > 0 ? "is-bad" : ""}>
            502 <b>{stats.failed}</b>
          </span>
        </div>
        <button type="button" className="bench__reset" onClick={reset}>
          重置
        </button>
      </div>

      <div className="bench__stage">
        <div className="bench-node bench-client">
          <span className="bench-node__kicker">CLIENT</span>
          <strong>curl /api</strong>
          <span className="bench-node__hint">等待下一次派发</span>
        </div>

        <div className="bench-link" aria-hidden="true">
          {packet ? <i key={`in-${packet.id}`} className="bench-packet bench-packet--in" /> : null}
        </div>

        <div className={`bench-node bench-gate ${inFlight ? "is-busy" : ""}`}>
          <span className="bench-node__kicker">GATEWAY</span>
          <strong>PINGORA</strong>
          <span className="bench-node__hint">RoundRobin</span>
        </div>

        <div className="bench-bus" aria-hidden="true" />

        <div className="bench-peers">
          {PEERS.map((peer, index) => {
            const selected = stats.selected[index] ?? 0;
            const isHit = packet?.peer === index;
            const isFlash = flash?.peer === index;
            const stateClass = peer.down ? (healthCheck ? "is-down" : "is-risky") : "is-up";
            return (
              <div
                key={peer.addr}
                className={`bench-peer ${isHit ? (packet?.bad ? "is-hit is-bad" : "is-hit") : ""}`}
              >
                <div className="bench-peer__rail" aria-hidden="true">
                  {isHit && packet ? (
                    <i
                      key={`rail-${packet.id}`}
                      className={`bench-packet bench-packet--rail ${packet.bad ? "is-bad" : ""}`}
                    />
                  ) : null}
                </div>
                <div
                  key={isFlash ? `flash-${flash.id}` : "rest"}
                  className={`bench-peer__card ${stateClass} ${
                    isFlash ? (flash.bad ? "flash-bad" : "flash-ok") : ""
                  }`}
                >
                  <span className="bench-peer__dot" aria-hidden="true" />
                  <div className="bench-peer__info">
                    <strong>{peer.addr}</strong>
                    <span>
                      {peer.down
                        ? healthCheck
                          ? "已标记故障 · 会被跳过"
                          : "不可达 · 仍会被轮询"
                        : peer.role}
                    </span>
                  </div>
                  <span className="bench-peer__count">
                    选中 <b>{selected}</b>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bench__controls">
        <div className="bench__switches">
          <button
            type="button"
            role="switch"
            aria-checked={healthCheck}
            className={`flow-switch ${healthCheck ? "is-on" : ""}`}
            onClick={() => setHealthCheck((value) => !value)}
          >
            <span className="flow-switch__dot" aria-hidden="true" />
            健康检查
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={auto}
            className={`flow-switch ${auto ? "is-on" : ""}`}
            onClick={() => setAuto((value) => !value)}
          >
            <span className="flow-switch__dot" aria-hidden="true" />
            自动派发
          </button>
        </div>
        <button
          type="button"
          className="btn btn--primary bench__send"
          onClick={sendRequest}
          disabled={inFlight}
        >
          {inFlight ? "请求在途…" : "发送请求"}
        </button>
      </div>

      <div className="bench__console">
        <div className="bench__console-head">
          <span>ACCESS LOG</span>
          <span className="bench__console-hint">最近 8 条</span>
        </div>
        <ol className="bench__logs">
          {logs.map((line) =>
            line.kind === "info" ? (
              <li key={`info-${line.id}`} className="is-info">
                <span>
                  就绪：健康检查开启时，轮询会跳过不可达的 127.0.0.1:343。关闭后它会重新被选中并返回
                  502。
                </span>
              </li>
            ) : (
              <li key={line.id} className={line.kind === "bad" ? "is-bad" : "is-ok"}>
                <span className="log-seq">#{String(line.seq).padStart(3, "0")}</span>
                <span className="log-addr">{line.addr}</span>
                <span className="log-status">{line.status}</span>
                <span className="log-ms">
                  {line.kind === "bad" ? "connection refused" : `${line.ms} ms`}
                </span>
              </li>
            ),
          )}
        </ol>
      </div>
    </div>
  );
}
