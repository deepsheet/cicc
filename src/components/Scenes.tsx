const drawings = [
  <>
    <path
      d="M0 103C55 99 45 48 25 66S81 99 103 51"
      stroke="#669bd5"
      strokeDasharray="5 5"
      strokeWidth="2"
      fill="none"
    />
    <g transform="rotate(-9 106 57)">
      <path d="M43 39L160 16 78 61Z" fill="#619ff3" />
      <path d="M78 61L160 16 82 86Z" fill="#2668c2" />
      <path d="M82 86L92 65 117 67" fill="#154c96" />
      <path d="M160 16L124 95 86 62" fill="#4287eb" />
      <path d="M160 16L86 62 82 86 78 61" fill="#b6dbff" />
    </g>
  </>,
  <>
    <circle cx="122" cy="34" r="20" fill="#ffcc69" />
    <path d="M6 113L76 29 143 113" fill="#709bcc" />
    <path d="M47 64L76 29 102 61 81 54 68 66 61 58" fill="white" />
    <path d="M67 113L130 48 190 113" fill="#9bc7de" />
    <path d="M109 70L130 48 155 75 135 66 126 74 118 67" fill="white" />
    {[32, 51, 151].map((x, i) => (
      <path
        key={x}
        transform={'translate(' + x + ' ' + (i === 1 ? 55 : 67) + ')'}
        d="M0 0L-13 26H-7L-18 45H18L7 26H13Z"
        fill={i === 1 ? '#268670' : '#4fa693'}
      />
    ))}
  </>,
  <>
    <path d="M90 91V12" stroke="#8c5942" strokeWidth="4" />
    <path d="M90 13l26 7-26 8" fill="#f57548" />
    <path d="M85 24L39 78H85" fill="#ffa650" />
    <path d="M96 31Q131 47 140 78H96Z" fill="white" />
    <path d="M33 83H150L130 106H53Z" fill="#3261a3" />
    <path d="M0 99q27-10 55 0t55 0t70 0v22H0" fill="#52bfda" />
    <path d="M0 111q28-11 64 0t66 0t62 0v14H0" fill="#2ba4c1" />
  </>,
  <>
    <circle
      cx="101"
      cy="60"
      r="34"
      fill="#ffba36"
      stroke="#ffdf87"
      strokeWidth="12"
    />
    <path d="M5 119Q50 60 122 119M55 119Q110 47 190 107V119" fill="#96c56b" />
  </>,
  <>
    <path d="M110 14A45 45 0 1 0 148 78Q81 87 110 14" fill="#ffca51" />
    <path
      d="M49 24l5 10 11 1-9 8 2 11-9-6-10 6 3-11-9-8 11-1z"
      fill="#ae8ee4"
    />
  </>,
  <>
    <path
      d="M45 72L47 20 81 44H113L146 20 149 75Q152 110 96 110T45 72"
      fill="#ffa753"
    />
    <path
      d="M71 69v5m49-5v5m-32 6q4 6 8 0 5 6 9 0"
      fill="none"
      stroke="#644633"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </>,
  <>
    <circle cx="126" cy="60" r="34" fill="#7fd8c8" stroke="#3c9c8d" strokeWidth="3" />
    <path
      d="M92 60h68M126 26q-17 34 0 68M126 26q17 34 0 68"
      fill="none"
      stroke="#fffdf8"
      strokeWidth="3"
    />
    <g>
      <rect x="16" y="68" width="25" height="34" rx="7" fill="#1f7669" />
      <rect x="45" y="55" width="25" height="47" rx="7" fill="#2d8f80" />
      <rect x="74" y="42" width="25" height="60" rx="7" fill="#43aa9a" />
      <text
        x="28.5"
        y="90"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontSize="17"
        fontWeight="700"
        fill="#fffdf8"
      >
        a
      </text>
      <text
        x="57.5"
        y="90"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontSize="18"
        fontWeight="700"
        fill="#fffdf8"
      >
        l
      </text>
      <text
        x="86.5"
        y="90"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontSize="19"
        fontWeight="700"
        fill="#fffdf8"
      >
        l
      </text>
    </g>
  </>,
];
export function Scene({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 180 120" className="scene" aria-hidden="true">
      <path
        d="M9 48q0-10 11-10q7-22 25-6q12 0 14 10zM127 92q1-12 14-12q9-25 24-5q13 0 14 13z"
        fill="white"
        opacity=".85"
      />
      {drawings[index]}
    </svg>
  );
}
