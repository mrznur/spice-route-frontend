"use client";

import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  MoreHorizontal,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Users,
  Utensils,
} from "lucide-react";

const branches = [
  { name: "Dhanmondi", city: "Dhaka", responses: 384, rating: "4.8" },
  { name: "Banani", city: "Dhaka", responses: 312, rating: "4.7" },
  { name: "Gulshan", city: "Dhaka", responses: 268, rating: "4.4" },
  { name: "Uttara", city: "Dhaka", responses: 190, rating: "4.3" },
  { name: "Mirpur", city: "Dhaka", responses: 130, rating: "4.1" },
];

const ratingTrend = [
  { date: "May 4", rating: 4.0 },
  { date: "May 11", rating: 4.3 },
  { date: "May 18", rating: 4.4 },
  { date: "May 25", rating: 4.7 },
  { date: "May 31", rating: 5.0 },
];

const activities = [
  { label: "Weekly guest experience", time: "2h", active: true },
  { label: "Mirpur wait times", time: "1d", active: false },
  { label: "May branch comparison", time: "3d", active: false },
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Feedback", icon: MessageSquare },
  { label: "Analytics", icon: BarChart3, active: true },
  { label: "AI insights", icon: Sparkles },
  { label: "Branches", icon: Store },
  { label: "Tables & QR codes", icon: QrCode },
  { label: "Team & managers", icon: Users },
  { label: "Settings", icon: Settings },
  { label: "Subscription", icon: CreditCard },
];

function DashboardSidebar() {
  return (
    <aside className="hidden w-[180px] shrink-0 flex-col border-r border-[#DEDEE3] bg-[#F0F0F2] md:flex">
      {/* Restaurant workspace */}
      <div className="flex h-[54px] items-center gap-2.5 border-b border-[#AFAFAF] px-3">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-[#414052] text-white">
          <Utensils size={12} strokeWidth={1.8} />
        </div>

        <span className="min-w-0 truncate text-[10px] font-semibold text-[#414052]">
          Juniper Kitchen
        </span>

        <ChevronDown size={11} className="ml-auto shrink-0 text-[#777687]" />
      </div>

      {/* Main navigation */}
      <div className="px-2 pt-4">
        <p className="mb-2 px-2 font-mono text-[8px] font-medium tracking-[0.1em] text-[#92919B]">
          WORKSPACE
        </p>

        <nav className="space-y-[2px]">
          {navigation.map(({ label, icon: Icon, active }) => (
            <div
              key={label}
              className={`flex min-h-[29px] items-center gap-2.5 rounded-[2px] px-2 text-[9px] transition-colors ${
                active
                  ? "bg-[#E2E1E6] font-semibold text-[#414052]"
                  : "font-medium text-[#777687]"
              }`}
            >
              <Icon size={12} strokeWidth={1.7} className="shrink-0" />
              <span className="truncate">{label}</span>

              {active && (
                <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-[#7187D7]" />
              )}
            </div>
          ))}
        </nav>

        {/* Search */}
        <div className="mt-2 border-t border-[#DEDEE3] pt-2">
          <div className="flex min-h-[29px] items-center gap-2.5 rounded-[2px] px-2 text-[9px] font-medium text-[#777687]">
            <Search size={12} strokeWidth={1.7} />
            Search
            <span className="ml-auto font-mono text-[8px] text-[#A09FAA]">
              /
            </span>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="mt-5 px-3">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-mono text-[8px] font-medium tracking-[0.08em] text-[#92919B]">
            RECENT ACTIVITY
          </p>
          <Clock3 size={10} className="text-[#92919B]" />
        </div>

        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.label} className="flex items-start gap-2">
              <span
                className={`mt-[4px] h-1.5 w-1.5 shrink-0 rounded-full ${
                  activity.active ? "bg-[#7187D7]" : "bg-[#C4C3CC]"
                }`}
              />

              <span className="min-w-0 flex-1 text-[8px] leading-[1.5] text-[#555466]">
                {activity.label}
              </span>

              <span className="shrink-0 font-mono text-[8px] text-[#92919B]">
                {activity.time}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Account controls */}
      <div className="mt-auto border-t border-[#DEDEE3] px-3 py-3">
        <div className="mb-3 flex items-center gap-2 text-[9px] font-medium text-[#777687]">
          <CircleHelp size={12} strokeWidth={1.7} />
          Help center
          <ArrowRight size={9} className="ml-auto" />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#414052] text-[9px] font-medium text-white">
            AM
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[9px] font-semibold text-[#414052]">
              Avery Morgan
            </p>
            <p className="text-[8px] text-[#898897]">Restaurant owner</p>
          </div>

          <ChevronDown size={11} className="text-[#898897]" />
        </div>
      </div>
    </aside>
  );
}

function DashboardHeader() {
  const tabs = [
    "Overview",
    "Branch performance",
    "Feedback trends",
    "Sentiment",
    "Reports",
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#AFAFAF] pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#414052] text-white">
            <Utensils size={12} />
          </div>
          <span className="text-[10px] font-semibold text-[#414052]">
            Juniper Kitchen
          </span>
          <span className="text-[10px] text-[#898897]">
            Restaurant workspace
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-[3px] border border-[#D8D7DF] bg-white px-2 py-1 font-mono text-[8px] font-medium tracking-wide text-[#777687]">
            DEMO DATA
          </span>
          <div className="hidden items-center gap-1.5 rounded-[3px] border border-[#D8D7DF] bg-white px-2.5 py-1.5 text-[9px] text-[#555466] sm:flex">
            <Activity size={11} />
            Refresh
          </div>
          <div className="hidden items-center gap-1.5 rounded-[3px] border border-[#D8D7DF] bg-white px-2.5 py-1.5 text-[9px] text-[#555466] sm:flex">
            <ArrowDownToLine size={11} />
            Export report
          </div>
          <div className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-[#D8D7DF] bg-white text-[#555466]">
            <MoreHorizontal size={14} />
          </div>
        </div>
      </div>

      <div className="flex gap-5 overflow-hidden border-b border-[#AFAFAF] pt-3">
        {tabs.map((tab) => (
          <div
            key={tab}
            className={`shrink-0 border-b-2 pb-2.5 text-[9px] ${
              tab === "Branch performance"
                ? "border-[#414052] font-semibold text-[#414052]"
                : "border-transparent text-[#777687]"
            }`}
          >
            {tab}
          </div>
        ))}
      </div>
    </>
  );
}

function DashboardFilters() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {[
        { label: "All branches", icon: Store },
        { label: "May 4–31, 2026", icon: CalendarDays },
        { label: "Weekly", icon: SlidersHorizontal },
      ].map(({ label, icon: Icon }) => (
        <div
          key={label}
          className="flex items-center gap-2 rounded-[3px] border border-[#D8D7DF] bg-white px-2.5 py-1.5 text-[9px] text-[#555466]"
        >
          <Icon size={11} className="text-[#898897]" />
          {label}
          <ChevronDown size={10} className="text-[#898897]" />
        </div>
      ))}
    </div>
  );
}

function MetricCard({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: string;
}) {
  return (
    <div className="min-w-0 border-r border-[#DEDEE3] px-3 py-3 last:border-r-0 sm:px-4 sm:py-4">
      <p className="font-mono text-[8px] font-medium tracking-[0.06em] text-[#777687]">
        {label}
      </p>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-[21px] font-semibold tracking-[-0.045em] text-[#414052] sm:text-[25px]">
          {value}
        </span>
        <span className="text-[9px] font-medium text-[#367A65]">
          ↑ {change}
        </span>
      </div>
    </div>
  );
}

function Metrics() {
  return (
    <div className="mt-4 grid grid-cols-1 divide-y divide-[#DEDEE3] border border-[#D8D7DF] bg-[#FAFAFB] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <MetricCard label="AVG. RATING" value="4.5 / 5" change="0.3" />
      <MetricCard label="TOTAL FEEDBACK" value="1,284" change="12%" />
      <MetricCard label="POSITIVE SENTIMENT" value="78%" change="6 pp" />
    </div>
  );
}

function RatingTrendChart() {
  const chart = {
    width: 620,
    height: 190,
    left: 38,
    right: 600,
    top: 14,
    bottom: 142,
  };

  const getX = (index: number) =>
    chart.left +
    ((index + 0.5) * (chart.right - chart.left)) / ratingTrend.length;

  const getY = (rating: number) =>
    chart.bottom - (rating / 5) * (chart.bottom - chart.top);

  const barWidth = 17;

  return (
    <div className="min-w-0 border border-[#DEDEE3] bg-[#FCFCFD] p-3 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-[11px] font-semibold text-[#414052]">
            Guest experience
          </h3>
          <p className="mt-1 text-[9px] text-[#898897]">
            How guests rated their visits over the last 28 days.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-[3px] border border-[#DEDEE3] bg-white px-2 py-1 text-[8px] text-[#555466]">
          Weekly
          <ChevronDown size={10} />
        </div>
      </div>

      <div className="mt-4">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          className="block h-auto w-full"
          role="img"
          aria-label="Weekly average guest ratings shown as a bar chart"
        >
          {[0, 1, 2, 3, 4, 5].map((rating) => {
            const y = getY(rating);

            return (
              <g key={rating}>
                <text
                  x="0"
                  y={y + 3}
                  fill="#777687"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {rating.toFixed(1)}
                </text>

                <line
                  x1={chart.left}
                  y1={y}
                  x2={chart.right}
                  y2={y}
                  stroke="#DEDEE3"
                  strokeWidth="1"
                />
              </g>
            );
          })}

          {ratingTrend.map((item, index) => {
            const x = getX(index);
            const y = getY(item.rating);
            const isLatest = index === ratingTrend.length - 1;

            return (
              <g key={item.date}>
                <text
                  x={x}
                  y={y - 7}
                  textAnchor="middle"
                  fill="#414052"
                  fontSize="10"
                  fontWeight="500"
                  fontFamily="monospace"
                >
                  {item.rating.toFixed(1)}
                </text>

                <rect
                  x={x - barWidth / 2}
                  y={y}
                  width={barWidth}
                  height={chart.bottom - y}
                  fill={isLatest ? "#607EF2" : "#716D83"}
                />

                <text
                  x={x}
                  y="169"
                  textAnchor="middle"
                  fill="#777687"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {item.date}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function BranchLeaderboard() {
  return (
    <div className="min-w-0 border border-[#DEDEE3] bg-[#FAFAFB] p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-semibold text-[#414052]">
          Branch leaderboard
        </h3>
        <span className="text-[8px] text-[#898897]">May 2026</span>
      </div>

      <div className="mt-3 space-y-3">
        {branches.map((branch, index) => (
          <div key={branch.name} className="flex items-center gap-2">
            <span className="w-3 shrink-0 font-mono text-[9px] text-[#898897]">
              {index + 1}.
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[10px] font-semibold tracking-[-0.01em] text-[#353446]">
                  {branch.name}
                </span>
                <span className="flex shrink-0 items-center gap-1 text-[9px] font-semibold text-[#414052]">
                  <Star size={9} fill="currentColor" />
                  {branch.rating}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-[9px] text-[#898897]">
                  {branch.responses} reviews
                </span>
                <span className="h-1 w-[43%] overflow-hidden rounded-full bg-[#E8E7EC]">
                  <span
                    className="block h-full rounded-full bg-[#858FB8]"
                    style={{ width: `${(branch.responses / 384) * 100}%` }}
                  />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SentimentBreakdown() {
  return (
    <div className="min-w-0 border border-[#DEDEE3] bg-[#FAFAFB] p-3 sm:p-4">
      <h3 className="text-[11px] font-semibold text-[#414052]">
        Sentiment breakdown
      </h3>
      <p className="mt-1 text-[9px] text-[#898897]">
        Based on 1,284 guest responses.
      </p>

      <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#E8E7EC]">
        <div className="w-[78%] bg-[#6C9B85]" />
        <div className="w-[14%] bg-[#D5B778]" />
        <div className="w-[8%] bg-[#C98585]" />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Positive", value: "78%", color: "bg-[#6C9B85]" },
          { label: "Neutral", value: "14%", color: "bg-[#D5B778]" },
          { label: "Negative", value: "8%", color: "bg-[#C98585]" },
        ].map((item) => (
          <div key={item.label}>
            <div className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${item.color}`} />
              <span className="text-[8px] text-[#777687]">{item.label}</span>
            </div>
            <p className="mt-1 text-[15px] font-semibold tracking-tight text-[#414052]">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecentFeedback() {
  const feedback = [
    {
      quote: "“Our server was wonderful, and the food came out hot.”",
      branch: "Dhanmondi",
      rating: "5.0",
      date: "May 31",
    },
    {
      quote: "“Loved the food. We waited a while to be seated.”",
      branch: "Mirpur",
      rating: "3.0",
      date: "May 31",
    },
  ];

  return (
    <div className="min-w-0 border border-[#DEDEE3] bg-[#FAFAFB] p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-semibold text-[#414052]">
          Recent feedback
        </h3>
        <span className="flex items-center gap-1 text-[8px] text-[#777687]">
          View all <ArrowRight size={10} />
        </span>
      </div>

      <div className="mt-3 divide-y divide-[#E5E4E9]">
        {feedback.map((item) => (
          <div key={item.quote} className="py-3 first:pt-0 last:pb-0">
            <p className="text-[9px] leading-[1.7] text-[#555466]">
              {item.quote}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[8px] text-[#898897]">
              <span>{item.branch}</span>
              <span>·</span>
              <span className="flex items-center gap-0.5 text-[#777687]">
                <Star size={9} fill="currentColor" />
                {item.rating}
              </span>
              <span>·</span>
              <span>{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="overflow-hidden border border-[#D8D7DF] bg-[#F5F5F7] shadow-[0_5px_20px_rgba(37,35,55,0.035)]">
      <div className="flex min-h-[560px]">
        <DashboardSidebar />

        <main className="min-w-0 flex-1 p-3 sm:p-5 lg:p-6">
          <DashboardHeader />

          <div className="mt-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[8px] font-medium tracking-[0.08em] text-[#898897]">
                  ANALYTICS / BRANCH PERFORMANCE
                </p>
                <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.04em] text-[#414052] sm:text-[23px]">
                  Performance analytics
                </h3>
                <p className="mt-1 text-[9px] leading-4 text-[#777687] sm:text-[10px]">
                  Compare guest experience, feedback volume, and sentiment
                  across branches.
                </p>
              </div>
              <div className="hidden items-center gap-1.5 rounded-[3px] border border-[#D8D7DF] bg-white px-2.5 py-1.5 text-[9px] text-[#555466] lg:flex">
                <Bell size={11} />
                Notifications
              </div>
            </div>

            <DashboardFilters />
            <Metrics />

            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-[12px] font-semibold text-[#414052]">
                  Guest experience overview
                </h3>
                <span className="font-mono text-[8px] text-[#898897]">
                  MAY 4–31, 2026
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.65fr_1fr]">
                <RatingTrendChart />
                <BranchLeaderboard />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
              <SentimentBreakdown />
              <RecentFeedback />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}


export function AnalyticsShowcase() {
  return (
    <section
      id="analytics"
      className="relative overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-14 sm:py-16 lg:py-20"
    >
      
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#777687]">
              Analytics & insights
            </p>

            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.04em] text-[#111111] sm:text-4xl lg:text-[2.75rem]">
              Data. <span className="text-[#53A548]">That talks.</span>
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#696879] sm:text-base">
              Understand guest satisfaction, compare branch performance, and
              spot patterns in your restaurant feedback—all from one analytics
              workspace.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 text-[10px] font-medium text-[#696879]">
            <ShieldCheck size={14} />
            <span>One workspace. Every branch.</span>
          </div>
        </div>

        <div className="mt-9 sm:mt-12">
          <DashboardPreview />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[9px] text-[#898897]">
            Illustrative dashboard preview · Sample restaurant data
          </p>
          <p className="flex items-center gap-1.5 text-[9px] text-[#777687]">
            <Check size={11} />
            Designed for multi-branch restaurant teams
          </p>
        </div>
      </div>
    </section>
  );
}
