import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useInView } from "../lib/hooks";
import { SectionHeader } from "./Section";

const GOOD_PEERS = ["1.1.1.1:443", "1.0.0.1:443"];
const BAD_PEER = "127.0.0.1:343";

type Counter = { picked: number; ok: number; fail: number };
type LogLine = { id: number; text: string; tone: "out" | "ok" | "fail" | "sys" };

const initialCounters = (): Record<string, Counter> => ({
  "1.1.1.1:443": { picked: 0, ok: 0, fail: 0 },
  "1.0.0.1:443": { picked: 0, ok: 0, fail: 0 },
  [BAD_PEER]: { picked: 0, ok: 0, fail: 0 },
});

const initialLog: LogLine[] = [{ id: 0, text: "→ 等待派发请求…", tone: "sys" }];

export function FailoverLab() {
  const { ref: boardRef, inView } = useInView<HTMLDivElement>({ threshold: 0.12 });
  const [badEnabled, setBadEnabled] = useState(true);
  const [healthCheck, setHealthCheck] = useState(false);
  const [auto, setAuto] = useState(false);
  const [counters, setCounters] = useState<Record<string, Counter>>(initialCounters);
  const [log, setLog] = useState<LogLine[]>(initialLog);
  const [hit, setHit] = useState<string | null>(null);

  const rrRef = useRef(0);
  const seqRef = useRef(1);
  const logIdRef = useRef(1);
  const hitTimer = useRef<number | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);

  const peers = badEnabled ? [...GOOD_PEERS, BAD_PEER] : GOOD_PEERS;

  const pushLog = (line: Omit<LogLine, "id">) => {
    setLog((prev) => [...prev.slice(-24), { ...line, id: logIdRef.current++ }]);
  };

  const dispatch = () => {
    const active = badEnabled ? [...GOOD_PEERS, BAD_PEER] : GOOD_PEERS;
    const candidates = healthCheck ? active.filter((addr) => GOOD_PEERS.includes(addr)) : active;
    if (!candidates.length) return;

    const chosen = candidates[rrRef.current % candidates.length]!;
    rrRef.current = (rrRef.current + 1) % 100000;

    const ok = GOOD_PEERS.includes(chosen);
    const seq = String(seqRef.current++).padStart(3, "0");

    setCounters((prev) => {
      const current = prev[chosen] ?? { picked: 0, ok: 0, fail: 0 };
      return {
        ...prev,
        [chosen]: {
          picked: current.picked + 1,
          ok: current.ok + (ok ? 1 : 0),
          fail: current.fail + (ok ? 0 : 1),
        },
      };
    });

    pushLog({
      text: `[${seq}] upstream peer is: Backend { addr: Inet(${chosen}), weight: 1 }`,
      tone: "out",
    });
    pushLog(
      ok
        ? { text: `[${seq}] → 200 OK · TLS handshake reused`, tone: "ok" }
        : { text: `[${seq}] → 502 Bad Gateway · connect refused`, tone: "fail" },
    );

    setHit(chosen);
    if (hitTimer.current) window.clearTimeout(hitTimer.current);
    hitTimer.current = window.setTimeout(() => setHit(null), 460);
  };

  useEffect(() => {
    return () => {
      if (hitTimer.current) window.clearTimeout(hitTimer.current);
    };
  }, []);

  const onAutoTick = useEffectEvent(() => dispatch());

  useEffect(() => {
    if (!auto || !inView) return;
    const interval = window.setInterval(() => onAutoTick(), 560);
    return () => window.clearInterval(interval);
  }, [auto, inView]);

  useEffect(() => {
    const node = consoleRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [log]);

  const toggleBad = () => {
    const next = !badEnabled;
    rrRef.current = 0;
    setBadEnabled(next);
    pushLog({
      text: next ? "— 候选列表加入 127.0.0.1:343（不可达）" : "— 候选列表移除 127.0.0.1:343",
      tone: "sys",
    });
  };

  const toggleHealth = () => {
    const next = !healthCheck;
    rrRef.current = 0;
    setHealthCheck(next);
    pushLog({
      text: next
        ? "— TcpHealthCheck 已开启（每 1s 探测一次）"
        : "— TcpHealthCheck 已关闭，选择器不再感知健康状态",
      tone: "sys",
    });
  };

  const reset = () => {
    rrRef.current = 0;
    seqRef.current = 1;
    logIdRef.current = 1;
    setAuto(false);
    setCounters(initialCounters());
    setLog(initialLog);
    setHit(null);
  };

  const insight = !badEnabled
    ? "候选列表里只有两个健康节点。RoundRobin 会严格按 1 → 2 → 1 → 2 的顺序派发，每一个请求都落在可达的后端上。"
    : healthCheck
      ? "健康检查把 DOWN 的 127.0.0.1:343 从候选池中剔除。轮询只在两个健康节点之间进行；如果它恢复健康，大约一秒内就会重新加入轮询。"
      : "轮询严格按列表顺序进行，不关心节点是否可达。三个节点依次被选中，于是每三个请求就有一个落到 127.0.0.1:343，返回 502。";

  const poolState = healthCheck ? "2 UP · 1 DOWN" : `${peers.length} 个候选 · 健康未知`;

  return (
    <section className="section lab" id="lab">
      <div className="container">
        <SectionHeader
          index="03"
          latin="FAILOVER LAB"
          title={
            <>
              让流量<span className="serif-em">亲手</span>跑一遍
            </>
          }
          lede="基于官方快速开始的本地模拟：两个可达的 DNS 节点，外加一个故意不可达的 127.0.0.1:343。拨动开关，看看健康检查如何改变轮询的结果。"
        />

        <div className="lab__board" ref={boardRef}>
          <div className="lab__top">
            <div className={`lab__peers ${badEnabled ? "has-three" : "has-two"}`}>
              {peers.map((addr, index) => {
                const isBad = addr === BAD_PEER;
                const counter = counters[addr] ?? { picked: 0, ok: 0, fail: 0 };
                const status = healthCheck
                  ? isBad
                    ? { label: "DOWN · 已剔除", tone: "down" }
                    : { label: "UP", tone: "up" }
                  : { label: "未探测", tone: "idle" };

                return (
                  <article
                    key={addr}
                    className={`peer-card ${isBad ? "peer-card--bad" : ""} ${
                      hit === addr ? "is-hit" : ""
                    }`}
                  >
                    <header>
                      <span className="peer-card__no">
                        NODE {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className={`peer-card__status peer-card__status--${status.tone}`}>
                        <i aria-hidden="true" />
                        {status.label}
                      </span>
                    </header>
                    <p className="peer-card__addr">{addr}</p>
                    <p className="peer-card__meta">
                      {isBad ? "TLS · 故意不可达" : "TLS · one.one.one.one"} · weight 1
                    </p>
                    <dl className="peer-card__stats">
                      <div>
                        <dt>被选中</dt>
                        <dd>{counter.picked}</dd>
                      </div>
                      <div>
                        <dt>200</dt>
                        <dd>{counter.ok}</dd>
                      </div>
                      <div>
                        <dt>502</dt>
                        <dd>{counter.fail}</dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>

            <div className="lab__controls">
              <div className="lab__controls-head">
                <span className="mono-label">演练开关</span>
                <span className="lab__pool">{poolState}</span>
              </div>

              <button
                className={`switch-row ${healthCheck ? "is-on" : ""}`}
                type="button"
                role="switch"
                aria-checked={healthCheck}
                onClick={toggleHealth}
              >
                <span className="switch-row__text">
                  <strong>健康检查</strong>
                  <span>TcpHealthCheck · 每 1s</span>
                </span>
                <span className="switch-row__control" aria-hidden="true">
                  <i />
                </span>
              </button>

              <button
                className={`switch-row ${badEnabled ? "is-on" : ""}`}
                type="button"
                role="switch"
                aria-checked={badEnabled}
                onClick={toggleBad}
              >
                <span className="switch-row__text">
                  <strong>接入坏节点</strong>
                  <span>127.0.0.1:343 · 不可达</span>
                </span>
                <span className="switch-row__control" aria-hidden="true">
                  <i />
                </span>
              </button>

              <div className="lab__actions">
                <button className="btn btn--paper" type="button" onClick={dispatch}>
                  发送一次请求
                </button>
                <button
                  className={`btn btn--ghost ${auto ? "is-active" : ""}`}
                  type="button"
                  aria-pressed={auto}
                  onClick={() => setAuto((value) => !value)}
                >
                  {auto ? "暂停派发" : "自动派发"}
                </button>
                <button className="btn btn--text" type="button" onClick={reset}>
                  重置
                </button>
              </div>
            </div>
          </div>

          <div className="lab__bottom">
            <div className="lab__console">
              <div className="lab__console-head">
                <span>stdio · 模拟输出</span>
                <span className="lab__console-tag">RUST_LOG=INFO</span>
              </div>
              <div
                className="lab__console-body"
                ref={consoleRef}
                tabIndex={0}
                aria-label="模拟输出日志"
              >
                {log.map((line) => (
                  <p key={line.id} className={`console-line console-line--${line.tone}`}>
                    {line.text}
                  </p>
                ))}
              </div>
            </div>

            <aside className="lab__insight" aria-live="polite">
              <div className="lab__insight-head">
                <span className="mono-label">值班笔记</span>
                <code>selection::RoundRobin</code>
              </div>
              <p>{insight}</p>
              <p className="lab__insight-foot">
                代码位置：<code>upstream_peer()</code> 里的 <code>self.0.select(b"", 256)</code>
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
