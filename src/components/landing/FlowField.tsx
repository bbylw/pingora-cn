import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "../../lib/hooks";

export type FlowTelemetry = {
  routed: number;
  ok: number;
  failed: number;
};

type FlowFieldProps = {
  healthCheck: boolean;
  keepAlive: boolean;
  http2: boolean;
  onTelemetry?: (telemetry: FlowTelemetry) => void;
};

type Point = { x: number; y: number };
type Cubic = [Point, Point, Point, Point];

const GATE_COUNT = 15;
const VIEW_OPTIONS: IntersectionObserverInit = { rootMargin: "120px" };

function cubicAt([p0, p1, p2, p3]: Cubic, t: number) {
  const u = 1 - t;
  const u2 = u * u;
  const t2 = t * t;
  const x = u2 * u * p0.x + 3 * u2 * t * p1.x + 3 * u * t2 * p2.x + t2 * t * p3.x;
  const y = u2 * u * p0.y + 3 * u2 * t * p1.y + 3 * u * t2 * p2.y + t2 * t * p3.y;
  return { x, y };
}

function makeGlowSprite(color: string) {
  const size = 32;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.35, color.replace("1)", "0.55)"));
  gradient.addColorStop(1, color.replace("1)", "0)"));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

export function FlowField({ healthCheck, keepAlive, http2, onTelemetry }: FlowFieldProps) {
  const { ref: wrapRef, inView } = useInView<HTMLDivElement>(VIEW_OPTIONS);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const optsRef = useRef({ healthCheck, keepAlive, http2 });
  const telemetryRef = useRef(onTelemetry);
  const reduced = useReducedMotion();

  useEffect(() => {
    optsRef.current = { healthCheck, keepAlive, http2 };
  }, [healthCheck, keepAlive, http2]);

  useEffect(() => {
    telemetryRef.current = onTelemetry;
  }, [onTelemetry]);

  useEffect(() => {
    const wrapNode = wrapRef.current;
    const canvasNode = canvasRef.current;
    if (!wrapNode || !canvasNode) return;
    const wrap: HTMLDivElement = wrapNode;
    const canvas: HTMLCanvasElement = canvasNode;
    const rawCtx = canvas.getContext("2d");
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    const staticCanvas = document.createElement("canvas");
    const staticCtx = staticCanvas.getContext("2d");
    if (!staticCtx) return;
    const sctx: CanvasRenderingContext2D = staticCtx;

    const glowOrange = makeGlowSprite("rgba(255,94,37,1)");
    const glowRed = makeGlowSprite("rgba(255,82,69,1)");

    let width = 0;
    let height = 0;
    let dpr = 1;

    type Row = { y: number; gy: number; jitter: number; homeSink: number };
    let rows: Row[] = [];
    let gateX = 0;
    let centerY = 0;
    let gateH = 0;
    let sinkX = 0;
    let sinkY: [number, number, number] = [0, 0, 0];
    let topPad = 22;
    let bottomPad = 64;

    const inflow = (row: Row): Cubic => [
      { x: -16, y: row.y },
      { x: width * 0.16, y: row.y },
      { x: gateX - width * 0.2, y: row.gy },
      { x: gateX, y: row.gy },
    ];

    const outflow = (row: Row, sink: number): Cubic => {
      const sy = sinkY[sink] ?? 0;
      return [
        { x: gateX, y: row.gy },
        { x: gateX + width * 0.17, y: row.gy },
        { x: sinkX - width * 0.2, y: sy + row.jitter * 0.4 },
        { x: sinkX, y: sy + row.jitter },
      ];
    };

    type Pulse = {
      row: number;
      t: number;
      speed: number;
      sink: number;
      bad: boolean;
    };
    type Flash = { sink: number; at: number; bad: boolean };

    let pulses: Pulse[] = [];
    let flashes: Flash[] = [];
    let sinkCursor = 0;
    let healthyCursor = 0;
    let spawnAcc = 0;
    let routed = 0;
    let ok = 0;
    let failed = 0;
    let lastEmit = 0;
    let lastTime = 0;
    let raf = 0;
    let disposed = false;

    function drawStatic() {
      if (!staticCanvas || width <= 0 || height <= 0) return;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, width, height);

      // fine dot field
      sctx.fillStyle = "rgba(238, 235, 224, 0.055)";
      for (let x = 12; x < width; x += 22) {
        for (let y = 12; y < height; y += 22) {
          sctx.fillRect(x, y, 1, 1);
        }
      }

      // faint flow lanes
      sctx.lineWidth = 1;
      for (const row of rows) {
        sctx.strokeStyle = "rgba(238, 235, 224, 0.07)";
        sctx.beginPath();
        const inCubic = inflow(row);
        sctx.moveTo(inCubic[0].x, inCubic[0].y);
        sctx.bezierCurveTo(
          inCubic[1].x,
          inCubic[1].y,
          inCubic[2].x,
          inCubic[2].y,
          inCubic[3].x,
          inCubic[3].y,
        );
        sctx.stroke();

        sctx.strokeStyle = "rgba(238, 235, 224, 0.055)";
        sctx.beginPath();
        const outCubic = outflow(row, row.homeSink);
        sctx.moveTo(outCubic[0].x, outCubic[0].y);
        sctx.bezierCurveTo(
          outCubic[1].x,
          outCubic[1].y,
          outCubic[2].x,
          outCubic[2].y,
          outCubic[3].x,
          outCubic[3].y,
        );
        sctx.stroke();
      }

      // gate body
      const gx = gateX - 8;
      const gy = centerY - gateH;
      const gw = 16;
      const gh = gateH * 2;
      sctx.save();
      sctx.beginPath();
      sctx.roundRect(gx, gy, gw, gh, 8);
      sctx.fillStyle = "rgba(255, 91, 37, 0.07)";
      sctx.fill();
      sctx.strokeStyle = "rgba(255, 91, 37, 0.58)";
      sctx.lineWidth = 1.2;
      sctx.stroke();

      const glow = sctx.createRadialGradient(gateX, centerY, 2, gateX, centerY, gh * 0.72);
      glow.addColorStop(0, "rgba(255, 91, 37, 0.1)");
      glow.addColorStop(1, "rgba(255, 91, 37, 0)");
      sctx.fillStyle = glow;
      sctx.fillRect(gx - gh, gy, gh * 2 + gw, gh);

      sctx.strokeStyle = "rgba(255, 130, 86, 0.7)";
      for (let i = 0; i < GATE_COUNT; i += 1) {
        const y = gy + ((i + 0.5) / GATE_COUNT) * gh;
        const inset = i === 7 ? 2 : 4;
        sctx.beginPath();
        sctx.moveTo(gateX - inset, y);
        sctx.lineTo(gateX + inset, y);
        sctx.stroke();
      }
      sctx.restore();

      sctx.save();
      sctx.fillStyle = "rgba(255, 122, 72, 0.9)";
      sctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
      sctx.textAlign = "center";
      sctx.fillText("PINGORA", gateX, centerY + gateH + 18);
      sctx.restore();

      // sinks
      const labels = ["1.1.1.1:443", "1.0.0.1:443", "127.0.0.1:343"];
      sctx.save();
      sctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
      for (let s = 0; s < 3; s += 1) {
        const sy = sinkY[s] ?? 0;
        sctx.beginPath();
        sctx.arc(sinkX, sy, 6, 0, Math.PI * 2);
        sctx.fillStyle = "#0b0e0b";
        sctx.fill();
        sctx.strokeStyle = "rgba(238, 235, 224, 0.26)";
        sctx.lineWidth = 1;
        sctx.stroke();
        sctx.beginPath();
        sctx.arc(sinkX, sy, 2.2, 0, Math.PI * 2);
        sctx.fillStyle = s === 2 ? "#ff5a4d" : "#9de3ad";
        sctx.fill();
        sctx.fillStyle = "rgba(235, 233, 220, 0.72)";
        sctx.textAlign = "right";
        sctx.fillText(labels[s] ?? "", sinkX - 16, sy + 3.5);
      }
      sctx.restore();
    }

    function rebuildGeometry() {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      staticCanvas.width = canvas.width;
      staticCanvas.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      topPad = 24;
      bottomPad = 62;
      const usable = Math.max(120, height - topPad - bottomPad);
      gateX = Math.round(width * 0.4);
      centerY = topPad + usable / 2;
      gateH = Math.min(usable * 0.36, 170);
      sinkX = width - 18;
      sinkY = [topPad + usable * 0.2, topPad + usable * 0.5, topPad + usable * 0.8];

      const count = Math.max(22, Math.min(42, Math.round(usable / 10)));
      rows = Array.from({ length: count }, (_, index) => {
        const y = topPad + 8 + ((usable - 16) * index) / Math.max(1, count - 1);
        return {
          y,
          gy: centerY + (y - centerY) * 0.14,
          jitter: ((index % 5) - 2) * (usable * 0.018),
          homeSink: index % 3,
        };
      });

      pulses = [];
      flashes = [];
      drawStatic();
    }

    function spawnPulse() {
      if (rows.length === 0) return;
      const opts = optsRef.current;
      let sink = 0;
      let bad = false;

      if (opts.healthCheck) {
        sink = healthyCursor % 2;
        healthyCursor += 1;
      } else {
        const pick = sinkCursor % 3;
        sinkCursor += 1;
        sink = pick;
        bad = pick === 2;
      }

      const rowIndex = Math.floor(Math.random() * rows.length);
      const baseSpeed = 0.58 + Math.random() * 0.2;
      const speed = baseSpeed * (opts.keepAlive ? 1 : 0.72);
      pulses.push({ row: rowIndex, t: 0, speed, sink, bad });
      if (pulses.length > 140) pulses.shift();
    }

    function drawPulses(now: number) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (staticCanvas) ctx.drawImage(staticCanvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        const flash = flashes[i];
        if (!flash) continue;
        const age = (now - flash.at) / 480;
        if (age >= 1) {
          flashes.splice(i, 1);
          continue;
        }
        const sy = sinkY[flash.sink] ?? 0;
        ctx.beginPath();
        ctx.arc(sinkX, sy, 6 + age * 18, 0, Math.PI * 2);
        ctx.strokeStyle = flash.bad
          ? `rgba(255, 90, 77, ${(1 - age) * 0.8})`
          : `rgba(157, 227, 173, ${(1 - age) * 0.65})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "lighter";
      for (const pulse of pulses) {
        const row = rows[pulse.row];
        if (!row) continue;
        let point: Point;
        let alpha = 1;
        if (pulse.t < 1) {
          point = cubicAt(inflow(row), pulse.t);
          alpha = Math.min(1, pulse.t * 4 + 0.2) * (1 - Math.max(0, pulse.t - 0.92) * 5);
        } else {
          const u = pulse.t - 1;
          point = cubicAt(outflow(row, pulse.sink), u);
          alpha = Math.min(1, u * 4 + 0.35);
        }
        const color = pulse.bad && pulse.t >= 1 ? glowRed : glowOrange;
        const size = pulse.bad && pulse.t >= 1 ? 20 : 17;
        ctx.globalAlpha = Math.max(0, Math.min(0.5, alpha * 0.42));
        ctx.drawImage(color, point.x - size / 2, point.y - size / 2, size, size);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.beginPath();
        ctx.arc(point.x, point.y, pulse.bad && pulse.t >= 1 ? 1.9 : 1.55, 0, Math.PI * 2);
        ctx.fillStyle = pulse.bad && pulse.t >= 1 ? "#ffb5ae" : "#fff1e6";
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      // small specular tick at gate while traffic passes
      const passing = pulses.filter((p) => p.t > 0.86 && p.t < 1.14).length;
      if (passing > 0) {
        const strength = Math.min(0.3, passing * 0.06);
        ctx.beginPath();
        ctx.ellipse(gateX, centerY, 12, gateH * 0.8, 0, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(gateX, centerY, 1, gateX, centerY, gateH * 0.8);
        g.addColorStop(0, `rgba(255, 110, 50, ${strength})`);
        g.addColorStop(1, "rgba(255, 110, 50, 0)");
        ctx.fillStyle = g;
        ctx.fill();
      }
    }

    function frame(now: number) {
      if (disposed) return;
      const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 0.016);
      lastTime = now;

      const opts = optsRef.current;
      const rate = (opts.http2 ? 22 : 14) * (opts.keepAlive ? 1 : 0.65);
      spawnAcc += dt * rate;
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        spawnPulse();
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const pulse = pulses[i];
        if (!pulse) continue;
        pulse.t += pulse.speed * dt;
        if (pulse.t >= 2) {
          pulses.splice(i, 1);
          routed += 1;
          if (pulse.bad) failed += 1;
          else ok += 1;
          flashes.push({ sink: pulse.sink, at: now, bad: pulse.bad });
          if (flashes.length > 8) flashes.shift();
        }
      }

      drawPulses(now);

      if (now - lastEmit > 280) {
        lastEmit = now;
        telemetryRef.current?.({ routed, ok, failed });
      }

      if (inView && !reduced) {
        raf = window.requestAnimationFrame(frame);
      }
    }

    function start() {
      window.cancelAnimationFrame(raf);
      lastTime = 0;
      if (reduced) {
        drawPulses(performance.now());
        return;
      }
      raf = window.requestAnimationFrame(frame);
    }

    rebuildGeometry();
    const resizeObserver = new ResizeObserver(() => {
      rebuildGeometry();
      if (reduced) drawPulses(performance.now());
    });
    resizeObserver.observe(wrap);

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed) drawStatic();
        if (reduced && !disposed) drawPulses(performance.now());
      });
    }

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
      } else if (inView && !reduced) {
        window.cancelAnimationFrame(raf);
        start();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    if (inView) start();
    else drawPulses(performance.now());

    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [inView, reduced, wrapRef]);

  return (
    <div className="flow-field" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="请求从左侧流入，穿过 Pingora 的十五个阶段，再分发到三个后端节点的实时流量示意"
      />
    </div>
  );
}
