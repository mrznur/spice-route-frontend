
'use client';

const stages = [
  { label: 'SCAN QR', number: '01' },
  { label: 'LEAVE FEEDBACK', number: '02' },
  { label: 'REVIEW RESPONSES', number: '03' },
  { label: 'IMPROVE SERVICE', number: '04' },
];

const cycleDuration = '15.5s';

export function FeedbackFlowSection() {
  return (
    <section className="feedback-flow-section relative overflow-hidden">

      <div className="relative mx-auto max-w-[1440px] px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl text-center">
          <span className="mb-5 block font-mono text-[10px] uppercase tracking-[0.24em] text-[#777]">
            From table to insight
          </span>

          <h2 className="text-balance text-3xl font-medium leading-[1.2] tracking-[-0.045em] text-[#171717] sm:text-4xl lg:text-[46px]">
            Feedback starts at the table.
            <span className="text-[#53A548]">
              {' '}Your guests share how it went, and every response lands in one place.
            </span>
          </h2>
        </div>

        <div className="feedback-flow-diagram relative mt-20">
          <svg
            className="feedback-flow-svg pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1200 220"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            {/* Incoming branches */}
            <g className="feedback-flow-lines" strokeWidth="1.15">
              <path d="M0 12 C65 12 65 76 150 110" stroke="#91A9E5" />
              <path d="M0 28 C55 28 80 83 150 110" stroke="#91A9E5" />
              <path d="M0 48 C65 48 75 92 150 110" stroke="#D99BC1" />
              <path d="M0 70 C65 70 85 100 150 110" stroke="#D99BC1" />
              <path d="M0 110 C55 110 90 110 150 110" stroke="#A1C77C" />
              <path d="M0 150 C65 150 85 120 150 110" stroke="#A1C77C" />
              <path d="M0 172 C65 172 80 133 150 110" stroke="#B49AE4" />
              <path d="M0 192 C65 192 65 144 150 110" stroke="#B49AE4" />
              <path d="M0 208 C65 208 70 151 150 110" stroke="#91A9E5" />

              {/* Parallel connections between stages */}
              <path d="M150 92 C245 92 355 92 450 92" stroke="#AFAFAF" />
              <path d="M150 101 C245 101 355 101 450 101" stroke="#AFAFAF" />
              <path d="M150 110 C245 110 355 110 450 110" stroke="#AFAFAF" />
              <path d="M150 119 C245 119 355 119 450 119" stroke="#AFAFAF" />
              <path d="M150 128 C245 128 355 128 450 128" stroke="#AFAFAF" />

              <path d="M450 92 C545 92 655 92 750 92" stroke="#AFAFAF" />
              <path d="M450 101 C545 101 655 101 750 101" stroke="#AFAFAF" />
              <path d="M450 110 C545 110 655 110 750 110" stroke="#AFAFAF" />
              <path d="M450 119 C545 119 655 119 750 119" stroke="#AFAFAF" />
              <path d="M450 128 C545 128 655 128 750 128" stroke="#AFAFAF" />

              <path d="M750 92 C845 92 955 92 1050 92" stroke="#AFAFAF" />
              <path d="M750 101 C845 101 955 101 1050 101" stroke="#AFAFAF" />
              <path d="M750 110 C845 110 955 110 1050 110" stroke="#AFAFAF" />
              <path d="M750 119 C845 119 955 119 1050 119" stroke="#AFAFAF" />
              <path d="M750 128 C845 128 955 128 1050 128" stroke="#AFAFAF" />

              {/* Outgoing branches */}
              <path d="M1050 110 C1120 110 1135 12 1200 12" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1140 28 1200 28" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1140 48 1200 48" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1140 70 1200 70" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1140 110 1200 110" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1140 150 1200 150" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1140 172 1200 172" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1135 192 1200 192" stroke="#38BDF8" />
              <path d="M1050 110 C1120 110 1135 208 1200 208" stroke="#38BDF8" />
            </g>

            {/* Incoming colored square particles */}
            <g>
              <rect width="5" height="5" fill="#91A9E5">
                <animateMotion dur="3.8s" repeatCount="indefinite" path="M0 12 C65 12 65 76 150 110" />
              </rect>
              <rect width="5" height="5" fill="#91A9E5">
                <animateMotion dur="4.2s" begin="-1.4s" repeatCount="indefinite" path="M0 28 C55 28 80 83 150 110" />
              </rect>
              <rect width="5" height="5" fill="#D99BC1">
                <animateMotion dur="4.4s" begin="-1.1s" repeatCount="indefinite" path="M0 48 C65 48 75 92 150 110" />
              </rect>
              <rect width="5" height="5" fill="#D99BC1">
                <animateMotion dur="4.1s" begin="-2.2s" repeatCount="indefinite" path="M0 70 C65 70 85 100 150 110" />
              </rect>
              <rect width="5" height="5" fill="#A1C77C">
                <animateMotion dur="4.3s" begin="-0.8s" repeatCount="indefinite" path="M0 110 C55 110 90 110 150 110" />
              </rect>
              <rect width="5" height="5" fill="#A1C77C">
                <animateMotion dur="4.1s" begin="-2.5s" repeatCount="indefinite" path="M0 150 C65 150 85 120 150 110" />
              </rect>
              <rect width="5" height="5" fill="#B49AE4">
                <animateMotion dur="4.6s" begin="-0.8s" repeatCount="indefinite" path="M0 172 C65 172 80 133 150 110" />
              </rect>
              <rect width="5" height="5" fill="#B49AE4">
                <animateMotion dur="4.4s" begin="-2s" repeatCount="indefinite" path="M0 192 C65 192 65 144 150 110" />
              </rect>
            </g>

            {/* Moving particles through the workflow */}
            <g fill="#38BDF8">
              <rect width="5" height="5">
                <animateMotion dur="3.25s" repeatCount="indefinite" path="M150 92 C245 92 355 92 450 92" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-1.1s" repeatCount="indefinite" path="M150 110 C245 110 355 110 450 110" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-2.1s" repeatCount="indefinite" path="M150 128 C245 128 355 128 450 128" />
              </rect>

              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-0.5s" repeatCount="indefinite" path="M450 92 C545 92 655 92 750 92" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-1.6s" repeatCount="indefinite" path="M450 110 C545 110 655 110 750 110" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-2.6s" repeatCount="indefinite" path="M450 128 C545 128 655 128 750 128" />
              </rect>

              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-0.9s" repeatCount="indefinite" path="M750 92 C845 92 955 92 1050 92" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-1.8s" repeatCount="indefinite" path="M750 110 C845 110 955 110 1050 110" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="3.25s" begin="-2.7s" repeatCount="indefinite" path="M750 128 C845 128 955 128 1050 128" />
              </rect>
            </g>

            {/* Incoming directional chevrons */}
            <g className="feedback-flow-chevron feedback-flow-chevron-in">
              <text fill="#91A9E5" fontSize="13" fontWeight="600">›
                <animateMotion dur="3.8s" repeatCount="indefinite" path="M0 12 C65 12 65 76 150 110" />
              </text>
              <text fill="#D99BC1" fontSize="13" fontWeight="600">›
                <animateMotion dur="4.4s" begin="-1.5s" repeatCount="indefinite" path="M0 70 C65 70 85 100 150 110" />
              </text>
              <text fill="#A1C77C" fontSize="13" fontWeight="600">›
                <animateMotion dur="4.3s" begin="-2s" repeatCount="indefinite" path="M0 150 C65 150 85 120 150 110" />
              </text>
              <text fill="#B49AE4" fontSize="13" fontWeight="600">›
                <animateMotion dur="4.6s" begin="-0.8s" repeatCount="indefinite" path="M0 192 C65 192 65 144 150 110" />
              </text>
            </g>

            {/* Multiple directional signals between stages */}
            <g className="feedback-flow-chevron">
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="3.25s" repeatCount="indefinite" path="M150 92 C245 92 355 92 450 92" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="3.25s" begin="-1.1s" repeatCount="indefinite" path="M150 110 C245 110 355 110 450 110" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="3.25s" begin="-0.5s" repeatCount="indefinite" path="M450 92 C545 92 655 92 750 92" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="3.25s" begin="-1.6s" repeatCount="indefinite" path="M450 110 C545 110 655 110 750 110" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="3.25s" begin="-0.9s" repeatCount="indefinite" path="M750 92 C845 92 955 92 1050 92" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="3.25s" begin="-1.8s" repeatCount="indefinite" path="M750 110 C845 110 955 110 1050 110" />
              </text>
            </g>

            {/* Outgoing particles — consistent pink */}
            <g fill="#38BDF8">
              <rect width="5" height="5">
                <animateMotion dur="4s" repeatCount="indefinite" path="M1050 110 C1120 110 1135 12 1200 12" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="4.4s" begin="-1.5s" repeatCount="indefinite" path="M1050 110 C1120 110 1140 48 1200 48" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="4.1s" begin="-2.4s" repeatCount="indefinite" path="M1050 110 C1120 110 1140 70 1200 70" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="4.5s" begin="-0.7s" repeatCount="indefinite" path="M1050 110 C1120 110 1140 110 1200 110" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="4.2s" begin="-1.8s" repeatCount="indefinite" path="M1050 110 C1120 110 1140 150 1200 150" />
              </rect>
              <rect width="5" height="5">
                <animateMotion dur="4.4s" begin="-2.5s" repeatCount="indefinite" path="M1050 110 C1120 110 1135 192 1200 192" />
              </rect>
            </g>

            {/* Outgoing directional chevrons */}
            <g className="feedback-flow-chevron">
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="4s" repeatCount="indefinite" path="M1050 110 C1120 110 1135 12 1200 12" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="4.4s" begin="-1.5s" repeatCount="indefinite" path="M1050 110 C1120 110 1140 70 1200 70" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="4.1s" begin="-2.4s" repeatCount="indefinite" path="M1050 110 C1120 110 1140 110 1200 110" />
              </text>
              <text fill="#38BDF8" fontSize="13" fontWeight="600">›
                <animateMotion dur="4.5s" begin="-0.7s" repeatCount="indefinite" path="M1050 110 C1120 110 1135 192 1200 192" />
              </text>
            </g>
          
            {/* Circular flowline endpoints */}
            <g fill="#F1F1F1" strokeWidth="1.5">
              <circle cx="2.5" cy="12" r="3" stroke="#91A9E5" />
              <circle cx="2.5" cy="28" r="3" stroke="#91A9E5" />
              <circle cx="2.5" cy="48" r="3" stroke="#D99BC1" />
              <circle cx="2.5" cy="70" r="3" stroke="#D99BC1" />
              <circle cx="2.5" cy="110" r="3" stroke="#A1C77C" />
              <circle cx="2.5" cy="150" r="3" stroke="#A1C77C" />
              <circle cx="2.5" cy="172" r="3" stroke="#B49AE4" />
              <circle cx="2.5" cy="192" r="3" stroke="#B49AE4" />
              <circle cx="2.5" cy="208" r="3" stroke="#91A9E5" />

              <circle cx="1197.5" cy="12" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="28" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="48" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="70" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="110" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="150" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="172" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="192" r="3" stroke="#38BDF8" />
              <circle cx="1197.5" cy="208" r="3" stroke="#38BDF8" />
            </g>

          </svg>

          {/* Workflow boxes */}
          <div className="feedback-flow-stages relative z-10 grid grid-cols-4 items-center gap-3">
            {stages.map((stage, index) => (
              <div
                key={stage.number}
                className={`feedback-flow-stage feedback-flow-stage-${index + 1}`}
                style={{
                  animationDelay: `${index * 3.25}s`,
                  animationDuration: cycleDuration,
                }}
              >
                <span className="feedback-flow-stage-number">
                  {stage.number}
                </span>

                <span className="feedback-flow-stage-label">
                  {stage.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center gap-3">
          <span className="h-[5px] w-[5px] bg-[#38BDF8]" />
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#888]">
            Every response moves your restaurant forward
          </p>
        </div>
      </div>

      <style jsx>{`
        .feedback-flow-section {
          background: #f1f1f1;
          color: #171717;
          border-top: 1px solid #afafaf;
          border-bottom: 1px solid #afafaf;
        }

        .feedback-flow-diagram {
          min-height: 220px;
        }

        .feedback-flow-svg {
          overflow: visible;
          z-index: 0;
        }

        .feedback-flow-lines path {
          stroke-opacity: 0.48;
          transition: stroke-opacity 250ms ease;
        }

        .feedback-flow-chevron text {
          opacity: 0.9;
          paint-order: stroke;
          stroke: #f1f1f1;
          stroke-width: 2px;
          stroke-linejoin: round;
        }

        .feedback-flow-stages {
          min-height: 220px;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          justify-items: center;
        }

        .feedback-flow-stage {
          position: relative;
          display: flex;
          width: 85%;
          min-height: 37px;
          align-items: center;
          justify-content: center;
          border: 1px solid #afafaf;
          background: #f1f1f1;
          padding: 7px 4px;
          text-align: center;
          animation-name: stage-activation;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .feedback-flow-stage-number {
          position: absolute;
          top: 5px;
          left: 7px;
          font-family: monospace;
          font-size: 7px;
          color: #888;
          letter-spacing: 0.08em;
        }

        .feedback-flow-stage-label {
          font-family: monospace;
          font-size: 8.5px;
          font-weight: 600;
          letter-spacing: 0.08em;
          line-height: 1.4;
          white-space: nowrap;
        }

        .feedback-flow-stage-3 {
          background: #38bdf8;
          border-color: #38bdf8;
          color: white;
        }

        .feedback-flow-stage-3 .feedback-flow-stage-number {
          color: rgba(255, 255, 255, 0.7);
        }

        @keyframes stage-activation {
          0%,
          2%,
          15% {
            box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
            border-color: #38bdf8;
          }

          18%,
          100% {
            box-shadow: none;
          }
        }

        @media (max-width: 900px) {
          .feedback-flow-diagram,
          .feedback-flow-stages {
            min-height: 190px;
          }

          .feedback-flow-stage {
            width: 85%;
            min-height: 37px;
          }

          .feedback-flow-stage-label {
            font-size: 7px;
            white-space: normal;
          }

          .feedback-flow-svg {
            opacity: 0.85;
          }
        }

        @media (max-width: 600px) {
          .feedback-flow-diagram {
            min-height: 260px;
            overflow-x: auto;
          }

          .feedback-flow-stages {
            width: 760px;
            min-height: 220px;
            gap: 12px;
          }

          .feedback-flow-svg {
            width: 760px;
            height: 220px;
          }

          .feedback-flow-stage {
            width: 85%;
            min-height: 37px;
          }

          .feedback-flow-stage-label {
            font-size: 8.5px;
            white-space: nowrap;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .feedback-flow-stage {
            animation: none;
          }

          .feedback-flow-svg animateMotion {
            display: none;
          }

          .feedback-flow-chevron text {
            display: none;
          }
        }
      `}</style>
    </section>
  );
}
