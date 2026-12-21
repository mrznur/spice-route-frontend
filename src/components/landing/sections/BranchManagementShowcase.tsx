
import {
  Building2,
  Users,
  MapPin,
  ShieldCheck,
  Store,
  UserRound,
  CheckCircle2,
} from 'lucide-react';

const branches = [
  {
    name: 'Dhanmondi',
    location: 'Dhaka, Bangladesh',
    managers: 2,
  },
  {
    name: 'Gulshan',
    location: 'Dhaka, Bangladesh',
    managers: 1,
  },
  {
    name: 'Uttara',
    location: 'Dhaka, Bangladesh',
    managers: 2,
  },
];

const responsibilities = [
  {
    icon: Store,
    title: 'Manage multiple branches',
    description:
      'Keep branch information and performance connected in one restaurant workspace.',
  },
  {
    icon: UserRound,
    title: 'Organize branch managers',
    description:
      'Assign managers to the locations they are responsible for.',
  },
  {
    icon: ShieldCheck,
    title: 'Control branch access',
    description:
      'Keep manager access limited to their assigned branches.',
  },
];

function BranchRow({
  branch,
}: {
  branch: (typeof branches)[number];
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[#AFAFAF] py-3.5 last:border-b-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#F2F2F2] text-[#53A548]">
        <MapPin className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#111111]">
          {branch.name}
        </p>
        <p className="mt-0.5 text-[11px] text-[#666666]">
          {branch.location}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#53A548]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#53A548]" />
          Active
        </span>
        <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#666666]">
          <Users className="h-3 w-3" />
          {branch.managers} managers
        </p>
      </div>
    </div>
  );
}

export function BranchManagementShowcase() {
  return (
    <section className="relative overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-16 sm:py-20 lg:py-24">

      <div className="relative z-10 mx-auto grid max-w-[1360px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        {/* Branch management preview */}
        <div className="order-2 min-w-0 lg:order-1">
          <div className="border border-[#AFAFAF] bg-white">
            {/* Preview header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#AFAFAF] px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center border border-[#AFAFAF] bg-[#F2F2F2] text-[#53A548]">
                  <Building2 className="h-[17px] w-[17px]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    Branch management
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#666666]">
                    Restaurant workspace
                  </p>
                </div>
              </div>

              <span className="border border-[#AFAFAF] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-[#555555]">
                Example preview
              </span>
            </div>

            <div className="p-4 sm:p-5">
              {/* Branch summary */}
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#666666]">
                    All locations
                  </p>
                  <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111111] tabular-nums">
                    03 <span className="text-sm font-normal text-[#666666]">branches</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-[#53A548]">
                  <span className="h-2 w-2 rounded-full bg-[#53A548]" />
                  All active
                </div>
              </div>

              {/* Branch list */}
              <div className="mt-5 border-y border-[#AFAFAF]">
                <div className="flex items-center justify-between py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#555555]">
                    Branch
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#555555]">
                    Status & team
                  </p>
                </div>

                {branches.map((branch) => (
                  <BranchRow key={branch.name} branch={branch} />
                ))}
              </div>

              {/* Role access */}
              <div className="mt-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#555555]">
                  Role-based access
                </p>

                <div className="grid grid-cols-2 border border-[#AFAFAF]">
                  <div className="border-r border-[#AFAFAF] p-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-[#53A548]" />
                      <p className="text-xs font-semibold text-[#111111]">
                        Owner
                      </p>
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-[#555555]">
                      Oversees all restaurant branches.
                    </p>
                    <div className="mt-2 flex items-center gap-1 text-[10px] font-medium text-[#53A548]">
                      <CheckCircle2 className="h-3 w-3" />
                      All locations
                    </div>
                  </div>

                  <div className="p-3">
                    <div className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 text-[#53A548]" />
                      <p className="text-xs font-semibold text-[#111111]">
                        Manager
                      </p>
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-[#555555]">
                      Works within assigned branches.
                    </p>
                    <div className="mt-2 flex items-center gap-1 text-[10px] font-medium text-[#53A548]">
                      <CheckCircle2 className="h-3 w-3" />
                      Assigned only
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 border-l-2 border-[#53A548] bg-[#F2F2F2] p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#53A548]" />
                <p className="text-[11px] leading-5 text-[#555555]">
                  Branch access follows restaurant roles and assigned manager
                  permissions.
                </p>
              </div>

              <p className="mt-4 text-center text-[10px] text-[#777777]">
                Illustrative interface and sample branch information.
              </p>
            </div>
          </div>
        </div>

        {/* Section introduction */}
        <div className="order-1 max-w-xl lg:order-2">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#555555]">
            Manage
          </p>

          <h2 className="max-w-lg text-3xl font-semibold leading-[1.12] tracking-[-0.04em] text-[#111111] sm:text-4xl lg:text-[2.75rem]">
            Every branch, <span className='text-[#53A548]'>connected.</span>
          </h2>

          <p className="mt-5 max-w-lg text-sm leading-7 text-[#333333] sm:text-base">
            Give owners a view of every location and managers access to the
            branches they run. Keep your restaurant teams and operations
            connected as your business grows.
          </p>

          <div className="mt-8 space-y-6">
            {responsibilities.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#AFAFAF] bg-white text-[#53A548]">
                    <Icon className="h-[17px] w-[17px]" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#111111]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#555555]">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 border-t border-[#AFAFAF] pt-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#53A548]" />
              <p className="text-xs leading-5 text-[#555555]">
                From branch oversight to manager permissions, keep the right
                people connected to the right locations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
