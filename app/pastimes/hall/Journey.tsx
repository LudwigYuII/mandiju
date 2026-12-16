import { ports, cases, encounters } from "./stories";
import { useT } from "./words";
import type { Display } from "./engine";
export function Volumes({
  selected,
  choose,
}: {
  selected: number;
  choose: (i: number) => void;
}) {
  const t = useT();
  return (
    <label>
      {t("选择案卷")}{" "}
      <select
        className="input"
        value={selected}
        onChange={(e) => choose(Number(e.target.value))}
      >
        <option value={-1}>{t("随机开卷")}</option>
        {cases.map((c, i) => (
          <option key={i} value={i}>
            {i + 1} · {t(c.title)}
          </option>
        ))}
      </select>
    </label>
  );
}
const pos = [
  [10, 72],
  [28, 27],
  [54, 21],
  [31, 78],
  [59, 75],
  [76, 37],
  [91, 72],
];
export function Journey({
  v,
  active,
  send,
}: {
  v: Display;
  active: boolean;
  send: (k: number) => void;
}) {
  const t = useT();
  const locations = v.ocean
    ? ports.map((_, i) => [
        13 + (i % 4) * 24 + ((i % 3) - 1) * 2,
        8 + Math.floor(i / 4) * 16,
      ])
    : v.expanded
      ? [
          [13, 17],
          [38, 12],
          [62, 18],
          [14, 48],
          [39, 53],
          [63, 48],
          [87, 84],
          [87, 15],
          [87, 49],
          [12, 83],
          [38, 86],
          [62, 80],
        ]
      : pos;
  return (
    <>
      <div
        className="river"
        style={{ height: v.ocean ? "28rem" : v.expanded ? "15rem" : undefined }}
        aria-label={t(
          v.ocean ? "二十二渡航图" : v.expanded ? "十二渡航图" : "七渡航图",
        )}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 50 Q20 72 40 49 T80 56 T115 35"
            stroke="#568f901f"
            strokeWidth="20"
            fill="none"
          />
          <polyline
            points={v.route.map((i) => locations[i].join(",")).join(" ")}
            stroke="#b77352"
            strokeWidth=".85"
            strokeDasharray="2 1"
            fill="none"
          />
        </svg>
        {ports.slice(0, locations.length).map(([name, , , , token], i) => {
          const k = v.buttons.indexOf("往" + name);
          return (
            <button
              key={i}
              disabled={!active || k < 0}
              aria-current={i === v.scene ? "location" : undefined}
              onClick={() => send(k)}
              style={{
                left: locations[i][0] + "%",
                top: locations[i][1] + "%",
              }}
            >
              {t(name)}
              {v.bag.includes(token) ? " ✓" : ""}
            </button>
          );
        })}
      </div>
      <small>{t("点渡口行舟 · ✓ 已探访")}</small>
      <details open={!!v.over}>
        <summary>{t("舟行录")}</summary>
        <p>{t(v.route.map((i) => ports[i][0]).join(" → "))}</p>
        {v.events.map((i) => (
          <p key={i}>{t(encounters[i].join(" · "))}</p>
        ))}
        {v.bag.map((item) => {
          const p = ports.find((a) => a[4] === item)!;
          return <p key={item}>{t(p[0] + " · " + p[3])}</p>;
        })}
      </details>
    </>
  );
}
