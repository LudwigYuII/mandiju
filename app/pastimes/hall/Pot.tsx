import { flight, winds } from "./challenge";
import { Court } from "./Court";
import { useState, useEffect } from "react";
import { pick, range } from "./board";
import { useT } from "./words";
import { Bronze } from "./Landscape";
export function Pot({
  target,
  wind: remoteWind,
  previous,
  send,
}: {
  target?: number;
  wind?: number;
  previous?: null | {
    power: number;
    angle: number;
    distance: number;
    wind?: number;
  };
  send?: (p: number, a: number) => void;
}) {
  const t = useT(),
    [trace, remember] = useState(previous ?? null),
    [visible, toggle] = useState(true),
    [breeze] = useState(winds),
    [local, set] = useState(() => pick(range(101)) + 155),
    [angle, tilt] = useState(48),
    [power, push] = useState(47),
    [shots, save] = useState<number[]>([]),
    [f, frame] = useState(-1),
    [msg, say] = useState("");
  const distance = target ?? local;
  const wind = remoteWind ?? breeze[Math.min(shots.length, 4)];
  const { vx, vy, duration, land } = flight(power, angle, wind),
    air = f >= 0;
  useEffect(() => {
    if (!air) return;
    let start = performance.now(),
      id = 0;
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / (duration * 155));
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
      remember({ power, angle, distance, wind });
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
  const horizontal = (vx - wind) * u + (wind * u * u) / duration;
  return (
    <>
      <svg
        viewBox="0 0 340 210"
        aria-hidden="true"
        style={{ width: "100%", background: "#a7b4a122" }}
      >
        <Court />
        {trace && visible && !air && <Trail {...trace} />}
        {air && (
          <Trail
            angle={angle}
            power={power}
            distance={distance}
            progress={f}
            wind={wind}
          />
        )}
        <g transform={"translate(" + (distance + 25) + " 157)"} fill="#86563c">
          <Bronze />{" "}
        </g>
        <g
          transform={
            "translate(" +
            (25 + horizontal) +
            " " +
            (149 - vy * u + 5 * u * u) +
            ") rotate(" +
            (Math.atan2(10 * u - vy, vx - wind + (2 * wind * u) / duration) *
              180) /
              Math.PI +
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
      <div className="breeze">
        {t(
          wind === 0
            ? "无风 · 先试投一次"
            : wind < 0
              ? "← 逆风 " + -wind + " · 加点力"
              : "顺风 " + wind + " → · 减点力",
        )}
      </div>
      {trace && (
        <label>
          <input
            type="checkbox"
            style={{ display: "inline", width: "auto", marginRight: 8 }}
            checked={visible}
            onChange={(e) => toggle(e.target.checked)}
          />
          {t(
            "前一投 · " +
              trace.angle +
              "° / 力度 " +
              trace.power +
              " / 壶距 " +
              trace.distance +
              " / 风 " +
              (trace.wind ?? 0),
          )}
        </label>
      )}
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
            className="throw-now"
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

function Trail({
  angle,
  power,
  distance,
  progress = 1,
  wind = 0,
}: {
  angle: number;
  power: number;
  distance: number;
  progress?: number;
  wind?: number;
}) {
  const rad = (angle * Math.PI) / 180,
    vy = power * Math.sin(rad),
    duration = (progress * (vy + Math.sqrt(vy * vy + 160))) / 10,
    dx = (power * Math.cos(rad) + wind * progress) * duration;
  return (
    <g fill="none" stroke="#88432a">
      <path
        d={
          "M25 149 q" +
          (power * Math.cos(rad) * duration) / 2 +
          " " +
          (-vy * duration) / 2 +
          " " +
          dx +
          " " +
          (-vy * duration + 5 * duration * duration)
        }
        strokeWidth="1.4"
        strokeDasharray="2 3"
      />
      {progress === 1 && (
        <>
          <circle cx={25 + dx} cy="157" r="3" fill="#f7db95" />
          <path d={"M" + (25 + distance) + " 167v8"} strokeWidth="2" />
        </>
      )}
    </g>
  );
}
