/** A spoken introduction and a student card for the two lesson formats. */
export function LessonArt({ listening }: { listening: boolean }) {
  return (
    <svg
      viewBox="0 0 300 248"
      aria-hidden="true"
      className="hidden w-full max-w-72 justify-self-end sm:block"
    >
      <circle cx="146" cy="126" r="115" fill="#213e58" />
      <path
        d="M32 59h26M45 46v26M260 185h20M270 175v20"
        stroke="#cbf477"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="236" cy="32" r="6" fill="#93e7d6" />
      <rect
        x="46"
        y="54"
        width="211"
        height="140"
        rx="18"
        fill="#7894f9"
        transform="rotate(-13 150 124)"
      />
      <g transform="rotate(9 150 124)">
        <rect x="40" y="62" width="220" height="143" rx="18" fill="#10263a" />
        <rect x="40" y="55" width="220" height="143" rx="18" fill="white" />
        <rect x="55" y="72" width="72" height="84" rx="10" fill="#d4f4ef" />
        <path d="M67 134Q54 80 90 81Q118 77 117 134" fill="#182f44" />
        <path d="M64 156q1-24 27-24t27 24" fill="#2449ba" />
        <path d="M84 123h14v12q-7 9-14 0" fill="#f59e6d" />
        <ellipse cx="91" cy="111" rx="19" ry="20" fill="#ffba88" />
        <path d="M70 112Q84 107 87 94Q95 105 112 106Q105 82 90 85Q70 86 70 112" fill="#182f44" />
        <path
          d="M83 110v2m15-2v2m-12 8q5 4 10 0"
          stroke="#182f44"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {listening ? (
          <g stroke="#2449ba" strokeWidth="5" strokeLinecap="round">
            {[12, 26, 44, 25, 15, 38, 62, 36, 24, 44, 25, 12].map((h, i) => (
              <path key={i} d={`M${146 + i * 8} ${111 - h / 2}v${h}`} />
            ))}
          </g>
        ) : (
          <g fill="#c4d4ee">
            <rect x="144" y="83" width="93" height="12" rx="6" fill="#2449ba" />
            <rect x="144" y="113" width="66" height="8" rx="4" />
            <rect x="144" y="132" width="85" height="8" rx="4" />
          </g>
        )}
        <path d="M57 176H175" stroke="#182f44" strokeWidth="16" strokeDasharray="3 3 1 4 5 2" />
        <circle cx="231" cy="174" r="28" fill="#cbf477" />
        {listening ? (
          <path d="M224 161v26l20-13" fill="#182f44" />
        ) : (
          <path d="m218 174 9 9 17-19" stroke="#182f44" strokeWidth="5" fill="none" />
        )}
      </g>
    </svg>
  );
}
