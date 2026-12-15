import { useState, useEffect } from "react";
import { pick, range } from "./board";
import { useT } from "./words";
import { Bronze } from "./Landscape";
export function Pot({
  target,
  send,
}: {
  target?: number;
  send?: (p: number, a: number) => void;
}) {
  const t = useT(),
    [local, set] = useState(() => pick(range(101)) + 155),
    [angle, tilt] = useState(48),
    [power, push] = useState(47),
    [shots, save] = useState<number[]>([]),
    [f, frame] = useState(-1),
    [msg, say] = useState("");
  const distance = target ?? local;
  const theta = (angle * Math.PI) / 180,
    vx = power * Math.cos(theta),
    vy = power * Math.sin(theta),
    duration = (vy + Math.sqrt(vy * vy + 160)) / 10,
    land = vx * duration,
    air = f >= 0;
  useEffect(() => {
    if (!air) return;
    let start = performance.now(),
      id = 0;
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / 1100);
      if (progress < 1) {
        frame(progress);
        id = requestAnimationFrame(tick);
        return;
      }
      const error = land - distance,
        score = Math.abs(error) <= 4 ? 3 : Math.abs(error) <= 12 ? 1 : 0;
      if (send) {
        frame(-1);
        send(power, angle);
        return;
      }
      save([...shots, score]);
      say(
        score
          ? "入壶 +" + score
          : (error > 0 ? "过远 " : "偏短 ") +
              Math.round(Math.abs(error)) +
              " 格",
      );
      frame(-1);
      if (score) set(pick(range(101)) + 155);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [air]);
  const u = Math.max(0, f) * duration;
  return (
    <>
      <svg
        viewBox="0 0 340 210"
        aria-hidden="true"
        style={{ width: "100%", background: "#a7b4a122" }}
      >
        <circle cx="260" cy="43" r="26" fill="#c2664d" opacity=".65" />
        <path
          d="M0 130 Q50 90 75 112 T153 97 T240 125 T340 95 V210H0"
          fill="#718e81"
          opacity=".24"
        />
        <path
          d="M0 150 Q100 90 150 140 T340 120 V210H0"
          fill="#536c60"
          opacity=".32"
        />
        <path d="M0 193H340" stroke="currentColor" />
        <g transform={"translate(" + (distance + 25) + " 157)"} fill="#86563c">
          <Bronze />{" "}
        </g>
        <g
          transform={
            "translate(" +
            (25 + vx * u) +
            " " +
            (149 - vy * u + 5 * u * u) +
            ") rotate(" +
            (Math.atan2(10 * u - vy, vx) * 180) / Math.PI +
            ")"
          }
        >
          <path d="M-32 0H0" stroke="#974533" strokeWidth="3" />
          <path d="M-32 0l-6 -4v8Z" fill="#974533" />
        </g>
      </svg>
      <p role="status">
        {t(
          target
            ? "壶距 " + target + " 格"
            : "壶距 " +
                distance +
                " 格 · 已投 " +
                shots.length +
                " / 5 · 得 " +
                shots.reduce((a, b) => a + b, 0) +
                " 分　" +
                msg,
        )}
      </p>
      {shots.length < 5 && (
        <>
          <label>
            {t("角度 ")}
            {angle}°
            <input
              type="range"
              disabled={air}
              min="28"
              max="58"
              value={angle}
              onChange={(e) => tilt(+e.target.value)}
            />
          </label>
          <label>
            {t("力度 ")}
            {power}
            <input
              type="range"
              disabled={air}
              min="34"
              max="53"
              value={power}
              onChange={(e) => push(+e.target.value)}
            />
          </label>
          <button
            disabled={air}
            onClick={() => {
              say("");
              frame(0);
            }}
          >
            {t("投壶")}
          </button>
        </>
      )}
    </>
  );
}
