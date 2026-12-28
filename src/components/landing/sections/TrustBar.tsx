
import {
  GitBranch,
  Languages,
  LayoutDashboard,
  QrCode,
} from "lucide-react";

const capabilities = [
  {
    icon: QrCode,
    title: "QR feedback at each table",
    description: "Guests scan a table code to rate their visit and leave a comment.",
  },
  {
    icon: Languages,
    title: "English, Bengali and Banglish",
    description: "Guests can leave feedback in the language they prefer.",
  },
  {
    icon: LayoutDashboard,
    title: "One feedback dashboard",
    description: "Review guest ratings and comments in one place.",
  },
  {
    icon: GitBranch,
    title: "Branch management",
    description: "Manage locations and limit managers to their assigned branches.",
  },
];

export function TrustBar() {
  return (
    <section
      aria-label="SpiceRoute platform capabilities"
      className="relative overflow-hidden bg-[#F2F2F2]"
    >

      {/* Feature grid: now spans the complete section height */}
      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">

          {/* Full-height vertical dividers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 hidden sm:block"
          >
            {/* Tablet: one divider between two columns */}
            <div className="absolute inset-y-0 left-1/2 border-l border-[#AFAFAF] lg:hidden" />

            {/* Desktop: three dividers between four columns */}
            <div className="absolute inset-y-0 left-1/4 hidden border-l border-[#AFAFAF] lg:block" />
            <div className="absolute inset-y-0 left-1/2 hidden border-l border-[#AFAFAF] lg:block" />
            <div className="absolute inset-y-0 left-3/4 hidden border-l border-[#AFAFAF] lg:block" />
          </div>

          {capabilities.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="relative z-10 flex items-start gap-3.5 px-5 py-10 sm:px-6 sm:py-12"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center text-[#333333]">
                  <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
                </div>

                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 max-w-[240px] text-xs leading-5 text-[#333333]">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
