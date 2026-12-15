export function Ink({
  index,
  night = false,
  sky = "",
}: {
  index: number;
  night?: boolean;
  sky?: string;
}) {
  const x = 215 + ((index * 13) % 120);
  return (
    <svg
      viewBox="0 0 420 204"
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        background: night ? "#203b41" : "#eee6d4",
      }}
    >
      <circle
        cx={x}
        cy={42 + (index % 3) * 9}
        r={index === 1 ? 31 : 19}
        fill={night ? "#f3dbab" : index === 10 ? "#be5940" : "#fff9de"}
      />
      {[0, 1, 2].map((j) => (
        <path
          key={j}
          fill={["#829c93", "#557871", "#244f49"][j]}
          opacity={0.38 + j * 0.22}
          d={
            "M0 161 " +
            Array.from(
              { length: 141 },
              (_, i) =>
                "L" +
                i * 3 +
                " " +
                (99 +
                  20 * j +
                  (34 - j * 5) * Math.sin(i * 0.047 + index + j * 2) +
                  9 * Math.cos(i * 0.175 + index) +
                  4 * Math.sin(i * 4.52)),
            ).join(" ") +
            " V161Z"
          }
        />
      ))}
      {Array.from({ length: 38 }, (_, i) => (
        <path
          key={i}
          stroke="#78988b"
          opacity=".5"
          d={
            "M" +
            ((i * 113) % 410) +
            " " +
            (161 + ((i * 13) % 43)) +
            "h" +
            (5 + (i % 8) * 6)
          }
        />
      ))}
      <g
        fill={night ? "#c3d7bf" : "#183b36"}
        transform={"translate(" + (50 + ((index * 53) % 280)) + " 174)"}
      >
        <path d="M-30 -6Q0 0 30 -6L21 0H-21ZM-14 -6Q-2 -26 10 -5Z M15 -5L16 -21L19 -5Z" />
        <circle cx="16" cy="-21" r="2" />
      </g>
      {Array.from({ length: index === 2 ? 12 : 3 }, (_, i) => (
        <path
          key={i}
          transform={
            "translate(" +
            (50 + i * 12) +
            " " +
            (40 + Math.abs(i - 5) * 4) +
            ")"
          }
          d="M0 0Q5 0 6 4Q9 0 14 1"
          fill="none"
          stroke={night ? "#f8ecd6" : "#294b42"}
        />
      ))}
      {sky &&
        Array.from({ length: 75 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              ((i * 79) % 420) +
              " " +
              ((i * 73) % 195) +
              (sky === "雨" ? "l-3 8" : "h.2")
            }
            stroke="white"
            strokeLinecap="round"
            opacity=".72"
            strokeWidth={sky === "雪" ? 3 : 1}
          />
        ))}
    </svg>
  );
}
