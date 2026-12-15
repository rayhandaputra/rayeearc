export function AuthOceanArt({ filterId }: { filterId: string }) {
  return (
    <>
      <svg
        viewBox="0 0 720 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      >
        <defs>
          <linearGradient
            id={`${filterId}-base`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#07282f" />
            <stop offset="48%" stopColor="#0b3c45" />
            <stop offset="100%" stopColor="#041519" />
          </linearGradient>
          <radialGradient
            id={`${filterId}-emerald`}
            cx="62%"
            cy="28%"
            r="52%"
          >
            <stop offset="0%" stopColor="#1b6f78" stopOpacity="0.6" />
            <stop offset="65%" stopColor="#0c3c44" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#041519" stopOpacity="0" />
          </radialGradient>
          <filter
            id={filterId}
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 0.022"
              numOctaves="5"
              seed="21"
              result="turbulence"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.80
                      0 0 0 0 0.96
                      0 0 0 0 0.94
                      0 0 0 18 -11.5"
              in="turbulence"
              result="foam"
            />
          </filter>
        </defs>

        <rect width="720" height="900" fill={`url(#${filterId}-base)`} />
        <rect width="720" height="900" fill={`url(#${filterId}-emerald)`} />
        <rect
          width="720"
          height="900"
          filter={`url(#${filterId})`}
          opacity="0.46"
        />

        <g fill="none" strokeLinecap="round">
          <path
            d="M-40 165 C 120 95, 290 220, 480 120 C 590 60, 680 110, 760 75"
            stroke="#c6f3ef"
            strokeOpacity="0.22"
            strokeWidth="2.2"
          />
          <path
            d="M-30 235 C 150 185, 310 295, 510 190 C 620 130, 690 175, 760 145"
            stroke="#9ee4de"
            strokeOpacity="0.16"
            strokeWidth="1.4"
          />
          <path
            d="M-50 385 C 140 325, 290 450, 495 360 C 615 305, 680 355, 760 325"
            stroke="#c6f3ef"
            strokeOpacity="0.18"
            strokeWidth="1.8"
          />
          <path
            d="M-40 530 C 180 460, 340 580, 560 470 C 640 430, 700 455, 760 440"
            stroke="#9ee4de"
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
        </g>

        <g transform="translate(595 510) rotate(-14)" opacity="0.94">
          <path
            d="M 42 -58 C 20 -36, 10 -12, 8 4 C -10 -10, -34 -18, -60 -16 C -34 -4, -14 10, 2 22 C -6 36, -12 52, -16 66 C -4 52, 8 36, 18 22 C 36 16, 54 14, 70 18 C 52 4, 34 -4, 22 -8 C 28 -26, 36 -44, 42 -58 Z"
            fill="#f4fbfb"
          />
          <path
            d="M 10 8 C 16 12, 22 14, 28 14 C 20 18, 12 20, 6 20 Z"
            fill="#93c5cc"
          />
        </g>
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#031216]/90 via-[#041d24]/38 to-[#031216]/35"
      />
    </>
  );
}
