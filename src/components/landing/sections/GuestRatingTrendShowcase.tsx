
import { Star, ArrowRight } from 'lucide-react';

const ratingPoints = [
  { x: 90, y: 126, label: 'May 4' },
  { x: 220, y: 105, label: 'May 11' },
  { x: 350, y: 91, label: 'May 18' },
  { x: 480, y: 65, label: 'May 25' },
  { x: 610, y: 43, label: 'May 31' },
];

const gridLines = [
  { y: 28, label: '5.0' },
  { y: 76, label: '4.5' },
  { y: 124, label: '4.0' },
  { y: 172, label: '3.5' },
];



export function GuestRatingTrendShowcase() {
  return (
    <section
      aria-labelledby="rating-trend-title"
      className="relative overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-16 sm:py-20"
    >
      

      <div className="relative z-[1] mx-auto w-full max-w-[1360px] px-5 sm:px-8">
        {/* Section heading */}
        <header className="mb-9 max-w-4xl">
          <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#333333]">
            Understand
          </p>

          <h2
            id="rating-trend-title"
            className="text-3xl font-medium tracking-[-0.035em] text-[#111111] sm:text-[38px] sm:leading-[1.15]"
          >
            Your feedback. <span className='text-[#53A548]'>One clear view</span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#333333] sm:text-base">
            Track rating trends over time and compare performance across
            locations.
          </p>
        </header>

        <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[1.85fr_1fr]">
          {/* Rating trend chart */}
          <article className="min-w-0 rounded-md border border-[#AFAFAF] bg-[#F2F2F2] p-4 sm:p-5 lg:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold tracking-tight text-[#111111] sm:text-lg">
                  Guest rating trend
                </h3>

                <p className="mt-1 font-mono text-[10px] text-[#333333]">
                  Average guest rating over time
                </p>
              </div>

              <div className="flex items-center gap-2 rounded border border-[#AFAFAF] bg-white px-3 py-2">
                <Star
                  aria-hidden="true"
                  className="h-4 w-4 fill-current text-[#333333]"
                />

                <span className="text-sm font-semibold tabular-nums text-[#111111]">
                  4.5 / 5
                </span>
              </div>
            </div>

            {/* Chart */}
            <div className="w-full overflow-hidden rounded-md border border-[#AFAFAF] bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 680 220"
                role="img"
                aria-label="Illustrative guest rating trend rising from 4.0 to nearly 5.0 between May 4 and May 31"
                className="h-auto w-full"
              >
                <defs>
                  <linearGradient
                    id="rating-area-fill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#53A548"
                      stopOpacity="0.16"
                    />
                    <stop
                      offset="100%"
                      stopColor="#53A548"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                {/* Horizontal grid lines */}
                {gridLines.map((line) => (
                  <g key={line.label}>
                    <line
                      x1="65"
                      y1={line.y}
                      x2="650"
                      y2={line.y}
                      stroke="#AFAFAF"
                      strokeOpacity="0.65"
                      strokeDasharray="3 6"
                    />

                    <text
                      x="48"
                      y={line.y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#333333"
                    >
                      {line.label}
                    </text>
                  </g>
                ))}

                {/* Green chart area */}
                <path
                  d="M90 126 L220 105 L350 91 L480 65 L610 43 L610 172 L90 172 Z"
                  fill="url(#rating-area-fill)"
                />

                {/* Green trend line */}
                <path
                  d="M90 126 L220 105 L350 91 L480 65 L610 43"
                  fill="none"
                  stroke="#53A548"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Circular chart markers */}
                {ratingPoints.map((point) => (
                  <g key={point.label}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="7"
                      fill="#FFFFFF"
                      stroke="#53A548"
                      strokeWidth="2"
                    />

                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="2.5"
                      fill="#53A548"
                    />

                    <text
                      x={point.x}
                      y="202"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#333333"
                    >
                      {point.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <p className="mt-3 font-mono text-[9px] text-[#333333]">
              ILLUSTRATIVE RATING DATA
            </p>
          </article>

          {/* Branch feedback highlight */}
          <article className="flex min-w-0 flex-col rounded-md border border-[#AFAFAF] bg-[#F2F2F2] p-4 sm:p-5 lg:p-6">
            <div className="mb-6">
              <span className="inline-flex items-center rounded border border-[#AFAFAF] bg-white px-3 py-1.5 font-mono text-[9px] font-medium tracking-[0.1em] text-[#333333]">
                ILLUSTRATIVE · NEEDS ATTENTION
              </span>
            </div>

            <div className="flex-1">
              <h3 className="text-xl font-semibold tracking-tight text-[#111111] sm:text-2xl">
                Gulshan Branch
              </h3>

              <div className="my-6 border-t border-[#AFAFAF]" />

              <p className="mb-3 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-[#333333]">
                Guest comment
              </p>

              <blockquote className="text-base leading-8 text-[#111111] sm:text-lg">
                “The food was good, but the waiting time was longer than
                expected.”
              </blockquote>
            </div>

            {/* Next step */}
            <div className="mt-8 rounded-md border border-[#AFAFAF] bg-white p-4 sm:p-5">
              <p className="mb-2 font-mono text-[9px] font-medium tracking-[0.13em] text-[#333333]">
                NEXT STEP
              </p>

              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold leading-6 text-[#111111]">
                  Check wait times during peak shifts
                </p>

                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#AFAFAF] bg-[#F2F2F2]">
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[#53A548]"
                  />
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
