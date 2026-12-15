import { memo, useId } from "react";
import { range } from "./board";
export const Court = memo(function Court() {
  const id = useId().replace(/:/g, "");
  return (
    <g>
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="#ccd9cd" />
          <stop offset=".65" stopColor="#fff2d2" />
          <stop offset="1" stopColor="#f1c397" />
        </linearGradient>
        <linearGradient id={id + "wood"} x2="0" y2="1">
          <stop stopColor="#976039" />
          <stop offset="1" stopColor="#d2a16b" />
        </linearGradient>
      </defs>
      <rect width="340" height="210" fill={"url(#" + id + "sky)"} />
      <circle cx="254" cy="49" r="18" fill="#d57650" />
      {["#9daea3", "#648886", "#345d5b"].map((c, j) => (
        <path
          key={c}
          fill={c}
          opacity=".75"
          d={
            "M0 156 " +
            range(86)
              .map(
                (i) =>
                  "L" +
                  i * 4 +
                  " " +
                  Math.round(
                    98 +
                      26 * j -
                      25 * Math.cos(i * 0.17 + j) -
                      9 * Math.sin(i * 0.42 + 2 * j) -
                      4 * Math.cos(i * 1.9),
                  ),
              )
              .join(" ") +
            "V170H0"
          }
        />
      ))}
      <path fill="#b7c6b5" d="M0 138Q80 127 170 136T340 133V180H0Z" />
      {range(33).map((i) => (
        <path
          key={i}
          stroke="#fff1d4"
          opacity=".57"
          d={
            "M" +
            ((61 * i) % 340) +
            " " +
            (139 + (i % 17)) +
            "h" +
            ((i % 17) + 3)
          }
        />
      ))}
      <g fill="#294947">
        <path d="M0 112Q90 152 125 150L50 166H0ZM340 115Q310 139 268 142L340 160Z" />
        <path d="M57 122h37l-10 -5 -8 -9 -7 9Z M63 122h2v18h-2ZM85 122h2v21h-2ZM57 135H94V138H57Z" />
        <path d="M110 50q5 0 7 4 3-5 8-6-5 3-8 9Z M130 39q4 0 5 3 3-4 6-4l-6 6Z" />
      </g>
      <path d="M0 0H75Q45 13 0 21ZM340 0H266Q311 16 340 18Z" fill="#253d39" />
      <g fill="#2d5147">
        {range(4).map((j) => (
          <g
            key={j}
            transform={
              "translate(" +
              (336 - j * 6) +
              " 160) rotate(" +
              (j * 5 - 12) +
              ")"
            }
          >
            <path
              d="M0 0Q-12 -94 0 -173"
              stroke="#2d5147"
              strokeWidth="2"
              fill="none"
            />
            {range(7).map((i) => (
              <path
                key={i}
                transform={
                  "translate(-5 " +
                  (-18 * i - 28) +
                  ") rotate(" +
                  (j * 17 + i * 21) +
                  ")"
                }
                d="M0 0Q-16 -9 -23 -1Q-8 -4 0 0Q13 -16 24 -14Q12 -10 0 0Z"
              />
            ))}
          </g>
        ))}
      </g>
      <path d="M0 160H340V210H0Z" fill={"url(#" + id + "wood)"} />
      <g stroke="#553720" opacity=".52">
        <path d="M0 161H340M0 172H340M0 189H340M0 207H340" />
        {range(12).map((i) => (
          <path key={i} d={"M" + i * 31 + " 160l" + (i * 8 - 44) + " 50"} />
        ))}
      </g>
      <path d="M0 163H340M0 174H340M0 191H340" stroke="#f2d9ad" opacity=".38" />
    </g>
  );
});
