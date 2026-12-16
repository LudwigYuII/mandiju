import type { Item } from "./room";
const figures = [
  <g>
    <path fill="#f9e4b4" d="M-30 -130H30V0H-30Z" />
    <path fill="#63847b" d="M-27 -25V-55L-14 -85 -4 -64 9 -103 27 -53V-25Z" />
    <path d="M-35 -130H35M-35 0H35" strokeWidth="6" />
    <path stroke="#a43826" strokeWidth="6" d="M-21 -113v9" />
  </g>,
  <g>
    <path
      fill="#d8bc83"
      strokeWidth="5"
      d="M-54 0V-98L0 -86 54 -98V0L0 -12ZM0 -86V-12"
    />
    <path
      fill="#284f3b"
      d="M-36 -14L-25 -87 -31 -62 -49 -70 -32 -55 -12 -71 -32 -46Z M24 -14L32 -86 29 -56 12 -70 28 -49 45 -68 27 -44Z"
    />
  </g>,
  <path d="M-34 -40H34V-28H27L31 0H22L17 -28H-17L-22 0H-31L-27 -28H-34Z" />,
  <g>
    <path d="M-44 0V-110H44V0H36V-7H-36V0Z" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={"translate(0 " + (-102 + i * 33) + ")"}>
        <path fill="#32231a" d="M-36 0H36V26H-36Z" />
        {[0, 1, 2, 3].map((j) => (
          <rect
            key={j}
            x={-32 + j * 14}
            width="12"
            y={j * 2}
            height={26 - j * 2}
            fill={["#9e4932", "#e7d9ae", "#526f68", "#bb9656"][j]}
          />
        ))}
      </g>
    ))}
  </g>,
  <g>
    <path strokeWidth="4" d="M0 0L-16 -54M0 0L13 -48M0 0V-60" />
    <path fill="#ab8348" d="M-15 -33H15L11 0H-11Z" />
  </g>,
  <g>
    <ellipse rx="32" ry="13" cy="-12" fill="#454c49" />
    <ellipse rx="23" ry="8" cy="-14" fill="#151a19" />
  </g>,
  <g>
    <path
      fill="#335641"
      d="M0 -27L-11 -65 -29 -76 -10 -71 -8 -89 0 -57 19 -74 8 -57 24 -60 0 -46Z"
    />
    <path
      fill="#9dbbb0"
      d="M-9 -46H9Q3 -36 14 -22Q22 -9 9 0H-9Q-22 -9 -14 -22Q-3 -36 -9 -46Z"
    />
  </g>,
  <g>
    <path d="M-48 -22Q0 -12 48 -24L32 -4H-31Z" />
    <path fill="#ead3a4" d="M-21 -18V-46Q0 -59 21 -46V-18ZM0 -51V-18" />
  </g>,
  <path fill="#abbfaf" d="M-23 -23H23Q18 -7 8 -5V0H-8V-5Q-18 -7 -23 -23Z" />,
  <path fill="#e2cb88" d="M-33 -30H27V-20H-27V-10H33V0H-31V-10H20V-20H-33Z" />,
  <path
    fill="#75837b"
    fillRule="evenodd"
    d="M-27 0L-9 -19 -24 -35 -4 -63 18 -68 10 -43 24 -23 10 -9 28 0ZM-11 -34L0 -49 6 -36Z"
  />,
  <g>
    <path
      fill="#6f7951"
      d="M-18 -29H18Q31 -7 10 -5L13 0H-13L-10 -5Q-31 -7 -18 -29Z"
    />
    <path
      fill="none"
      stroke="#fff9"
      strokeWidth="3"
      d="M0 -31Q16 -42 0 -52T0 -78"
    />
  </g>,
];
export default function Furniture({
  item,
  active,
}: {
  item: Item;
  active: boolean;
}) {
  return (
    <g
      transform={
        "translate(" +
        item.x * 6.8 +
        " " +
        item.y * 3.4 +
        ") scale(" +
        item.size / 100 +
        ")"
      }
      fill="#81482c"
      stroke="#442d1c"
      strokeWidth="1.5"
    >
      {active && (
        <ellipse
          rx="42"
          ry="10"
          fill="#fff6"
          stroke="#ac382b"
          strokeWidth="3"
        />
      )}
      {item.kind < 12 ? (
        figures[item.kind]
      ) : (
        <g>
          <rect
            x="-46"
            y="-68"
            width="92"
            height="68"
            strokeWidth="5"
            fill="#f8ecd2"
          />
          <circle cx="23" cy="-49" r="8" fill="#bb5c36" stroke="none" />
          <path
            fill="#738d81"
            stroke="none"
            d="M-41 -12V-22Q-17 -33 0 -24T41 -20V-12Z"
          />
          <path
            fill="#254a45"
            stroke="#254a45"
            d={
              [
                "M-15 -12L-7 -53 -10 -40 -31 -50 -11 -35 9 -46 -11 -28Z",
                "M-18 -16L-13 -41 -6 -16Z M-13 -41L-31 -47 -27 -53 -13 -41 -8 -59 -2 -56 -13 -41 5 -36 1 -30 -13 -41 -20 -25 -25 -28Z",
                "M-37 -15L-11 -52 14 -15Z M4 -15L17 -34 31 -15Z",
                "M-30 -18L-18 -48 -6 -18Z M-12 -16L2 -58 15 -16Z",
                "M-40 -14L-25 -37 -18 -29 -6 -54 13 -21 21 -34 38 -14Z",
                "M-31 -23H18L9 -15H-23Z M-9 -54V-28H10Z M-13 -46V-28H-25Z",
                "M-32 -20L-14 -53 0 -45 11 -22 28 -36 34 -13H-26Z",
                "M-8 -18Q-8 -33 -34 -42Q-14 -47 -5 -37Q4 -48 23 -42Q-2 -35 -3 -18Z",
              ][item.kind - 12]
            }
          />
        </g>
      )}
    </g>
  );
}
