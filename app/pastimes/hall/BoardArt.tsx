import { range } from "./board";
import { useT } from "./words";
export function BoardArt() {
  const t = useT();
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 900 1070" preserveAspectRatio="none">
        <g fill="none" stroke="#714524" strokeWidth="3">
          <rect x="40" y="40" width="820" height="990" strokeWidth="5" />
          <rect x="50" y="50" width="800" height="970" />
          {range(7).map((i) => (
            <path key={i} d={"M" + (150 + 100 * i) + " 50v400m0 170v400"} />
          ))}
          {range(8).map((i) => (
            <path
              key={i}
              d={"M50 " + (150 + 100 * i + (i >= 4 ? 70 : 0)) + "h800"}
            />
          ))}
          <path d="M350 50l200 200m0 -200l-200 200M350 820l200 200m0 -200l-200 200" />
          {[19, 25, 27, 29, 31, 33, 35, 54, 56, 58, 60, 62, 64, 70].map((n) => (
            <g
              key={n}
              transform={
                "translate(" +
                (50 + (n % 9) * 100) +
                " " +
                (50 + Math.floor(n / 9) * 100 + (n >= 45 ? 70 : 0)) +
                ")"
              }
            >
              {n % 9 !== 0 && <path d="M-25 -8h17v-17M-25 8h17v17" />}
              {n % 9 !== 8 && <path d="M25 -8h-17v-17M25 8h-17v17" />}
            </g>
          ))}
        </g>
        <g fill="#683818" fontSize="58" fontFamily="serif" textAnchor="middle">
          <text x="245" y="556">
            楚　河
          </text>
          <text x="655" y="556">
            {t("汉　界")}
          </text>
        </g>
      </svg>
      <div className="river-gap" aria-hidden="true" />
    </>
  );
}
