import { range } from "./board";
import { memo } from "react";
// Orthographic projection of a lathed bronze vessel. Sample the facing half of each ring.
export const Bronze = memo(function Bronze() {
  const profile = [
    [9, 36],
    [10, 34],
    [8, 33],
    [12, 30],
    [14, 26],
    [14, 22],
    [13, 20],
    [9, 16],
    [6, 13],
    [6, 6],
    [7, 4],
    [11, 3],
    [12, 0],
  ];
  const project = (r: number, h: number, a: number) =>
    [r * Math.cos(a), h + 0.23 * r * Math.sin(a)]
      .map((x) => x.toFixed(3))
      .join(",");
  return (
    <g>
      <ellipse cy="36" cx="4" rx="20" ry="3" fill="#1c312d55" />
      {profile.slice(1).map(([r, h], i) =>
        range(24).map((j) => {
          const a = (j * Math.PI) / 24,
            b = ((j + 1) * Math.PI) / 24,
            [s, y] = profile[i],
            gold = [0, 4, 6, 9, 11].includes(i),
            light = Math.round(
              27 +
                20 * Math.sin(a - 0.55) +
                19 * Math.exp(-((a - 2.25) ** 2) * 22),
            );
          return (
            <polygon
              key={i + "-" + j}
              points={[
                project(s, y, a),
                project(s, y, b),
                project(r, h, b),
                project(r, h, a),
              ].join(" ")}
              fill={
                gold
                  ? "hsl(38,52%," + (light + 16) + "%)"
                  : "hsl(166,24%," + light + "%)"
              }
              strokeWidth=".14"
              stroke="#30433944"
            />
          );
        }),
      )}
      <ellipse
        rx="11.7"
        ry="2.7"
        fill="#1c2c29"
        stroke="#dfb96d"
        strokeWidth="1.2"
      />
    </g>
  );
});
export const Scroll = memo(function Scroll({ place = 0 }: { place?: number }) {
  const fog = [
    "#ebe3cb",
    "#cadfdb",
    "#f3d2ac",
    "#e8dfc7",
    "#cad6d9",
    "#e6c8a4",
    "#f0b88e",
    "#e6c192",
    "#d4cdba",
    "#99bdba",
    "#efa983",
    "#596680",
  ][place%12];
  return (
    <svg role="img" aria-label="江山行舟" viewBox="0 0 720 228" width="100%">
      <rect width="720" height="228" fill={fog} />
      <circle
        cx={560 - 60 * (place % 7)}
        cy={45 + place * 5}
        r="23"
        fill={place === 11 ? "#fff5ce" : "#c95339"}
      />
      {["#9aaea4", "#578781", "#1e5653"].map((color, k) => {
        const y = range(181).map((i) =>
          Math.round(
            103 +
              k * 25 -
              (48 - k * 6) *
                Math.abs(
                  Math.sin(i * 0.053 + place + k) +
                    0.37 * Math.sin(i * 0.183 + k + place) +
                    0.15 * Math.sin(i * 0.67 + k),
                ),
          ),
        );
        return (
          <g key={k} fill={color} opacity=".82">
            <path
              d={
                "M0 166 " +
                y.map((v, i) => "L" + 4 * i + " " + v).join(" ") +
                " V166Z"
              }
            />
            {y.map((v, i) => (
              <path
                key={i}
                d={"M" + 4 * i + " " + v + "l-12 " + (14 + (i % 18))}
                stroke="#fff7d4"
                opacity=".16"
              />
            ))}
          </g>
        );
      })}
      <path
        d="M0 174Q160 160 360 172T720 168V228H0"
        fill="#87a7a7"
        opacity=".4"
      />
      {range(66).map((i) => (
        <path
          key={i}
          d={
            "M" +
            ((i * 71) % 720) +
            " " +
            (171 + ((i * 13) % 57)) +
            "h" +
            (10 + (i % 29))
          }
          stroke="#fff9da"
          opacity=".7"
        />
      ))}
      <g
        transform={"translate(" + (85 + (place % 7) * 86) + " 194)"}
        fill="#342d26"
      >
        <path d="M-36 -6Q-6 2 36 -6L25 1H-24Z M-16 -3Q-14 -23 6 -14L12 -3Z" />
        <circle cx="19" cy="-19" r="3" />
        <path d="M19 -18l-5 13h9Z" />
        <path d="M14 -21L34 6" stroke="#342d26" strokeWidth="2" />
      </g>
      <g
        transform={"translate(" + (place % 2 ? 530 : 125) + " 145)"}
        fill="#2d342b"
      >
        <path d="M-40 0Q-17 1 0 -18Q17 1 40 0L26 5H-26Z M-21 4h4v17h-4Z M17 4h4v17h-4Z" />
        <rect x="-12" y="7" width="6" height="9" fill="#e49e52" />
      </g>
    </svg>
  );
});
