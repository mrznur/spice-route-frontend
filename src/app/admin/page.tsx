"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import {
  useAdminRestaurants,
  useAdminStats,
  useAdminUsers,
  useUpdateRestaurantStatus,
  useUpdateAdminUserStatus,
  useDeleteAdminUser,
} from "@/hooks/useAdminApi";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import {
  Shield,
  Building2,
  Users,
  MessageSquare,
  TrendingUp,
  LogOut,
  ChevronDown,
  CheckCircle,
  XCircle,
  Loader2,
  CreditCard,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminPaymentReviews } from "@/components/admin/AdminPaymentReviews";
import Image from "next/image";
// ── helpers ───────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon,
  loading,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <div
      className="rounded-md p-4"
      style={{
        background: "var(--ds-surface)",
        border: "1px solid var(--ds-border)",
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p
          className="text-xs font-medium"
          style={{ color: "var(--ds-text-2)" }}
        >
          {label}
        </p>
        <div
          className="flex items-center justify-center w-7 h-7 rounded flex-shrink-0"
          style={{
            background: "var(--ds-accent-muted)",
            color: "var(--ds-accent-text)",
          }}
        >
          {icon}
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-7 w-16" />
      ) : (
        <p
          className="text-2xl font-semibold tabular-nums"
          style={{ color: "var(--ds-text)" }}
        >
          {value}
        </p>
      )}
    </div>
  );
}

type Tab = "restaurants" | "users" | "payments";
type SortDirection = "asc" | "desc";
type RestaurantSortKey = "name" | "ownerName" | "branchCount" | "feedbackCount" | "status" | "createdAt";
type UserSortKey = "name" | "email" | "role" | "restaurantName" | "planName" | "active" | "createdAt";

function compareAdminValues(left: string | number | boolean | null | undefined, right: string | number | boolean | null | undefined): number {
  if (typeof left === "number" && typeof right === "number") return left - right;
  if (typeof left === "boolean" && typeof right === "boolean") return Number(left) - Number(right);
  return String(left ?? "").localeCompare(String(right ?? ""), undefined, { numeric: true, sensitivity: "base" });
}

// ── page ──────────────────────────────────────────────────────────────────
export default function AdminPage() {
  const { user, isSuperAdmin, isLoading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("restaurants");
  const [tabTransitioning, setTabTransitioning] = useState(false);

  function handleTabChange(nextTab: Tab) {
    if (nextTab === tab) return;

    setTabTransitioning(true);
    setTab(nextTab);
    setMobileMenuOpen(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => setTabTransitioning(false));
    });
  }
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "SUSPENDED"
  >("ALL");
  const [restaurantSearch, setRestaurantSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [restaurantSortKey, setRestaurantSortKey] = useState<RestaurantSortKey>("createdAt");
  const [userSortKey, setUserSortKey] = useState<UserSortKey>("createdAt");
  const [restaurantSortDirection, setRestaurantSortDirection] = useState<SortDirection>("desc");
  const [userSortDirection, setUserSortDirection] = useState<SortDirection>("desc");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
    if (!authLoading && user && !isSuperAdmin) router.replace("/dashboard");
  }, [user, isSuperAdmin, authLoading, router]);

  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: restaurants, isLoading: restLoading } = useAdminRestaurants();
  const { data: users, isLoading: usersLoading } = useAdminUsers();
  const updateStatus = useUpdateRestaurantStatus();
  const updateAdminUserStatus = useUpdateAdminUserStatus();
  const deleteAdminUser = useDeleteAdminUser();

  if (authLoading || !user || !isSuperAdmin) return null;

  const initials =
    user.name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "?";

  async function handleToggle(
    id: string,
    current: "ACTIVE" | "SUSPENDED",
    name: string,
  ) {
    const next = current === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await updateStatus.mutateAsync({ id, status: next });
      toast.success(`${name} is now ${next.toLowerCase()}`);
    } catch {
      toast.error("Failed to update status");
    }
  }

  async function handleUserStatusToggle(
    id: string,
    active: boolean,
    name: string,
  ) {
    try {
      await updateAdminUserStatus.mutateAsync({ id, active: !active });
      toast.success(`${name} is now ${active ? "inactive" : "active"}`);
    } catch {
      toast.error("Failed to update user status");
    }
  }

  async function handleUserDelete(id: string, name: string, email: string) {
    if (!window.confirm(
      `Permanently delete ${name} (${email})? This cannot be undone. Users referenced by payment records cannot be deleted.`,
    )) return;

    try {
      await deleteAdminUser.mutateAsync(id);
      toast.success(`${name} was deleted`);
    } catch {
      toast.error("Could not delete user. They may be referenced by payment records.");
    }
  }

  const filteredRest = (restaurants ?? [])
    .filter((r) => {
      const term = restaurantSearch.trim().toLocaleLowerCase();
      const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
      const matchesSearch = !term || [r.name, r.slug, r.ownerName, r.ownerEmail].some((value) => value?.toLocaleLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => compareAdminValues(a[restaurantSortKey], b[restaurantSortKey]) * (restaurantSortDirection === "asc" ? 1 : -1));

  const filteredUsers = (users ?? [])
    .filter((u) => {
      const term = userSearch.trim().toLocaleLowerCase();
      return !term || [u.name, u.email, u.role, u.restaurantName, u.planName, u.planCode, u.subscriptionStatus].some((value) => value?.toLocaleLowerCase().includes(term));
    })
    .sort((a, b) => compareAdminValues(a[userSortKey], b[userSortKey]) * (userSortDirection === "asc" ? 1 : -1));

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      router.replace("/login");
    }
  }

  const selectStyle = {
    border: "1px solid var(--ds-border-2)",
    background: "var(--ds-elevated)",
    color: "var(--ds-text)",
  };
  const searchStyle = { ...selectStyle, minHeight: "2.25rem" };

  return (
    <div className="admin-shell flex h-screen w-full min-w-0 overflow-hidden" style={{ background: "var(--ds-bg)" }}>
      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col shadow-2xl"
            style={{
              background: "var(--ds-sidebar)",
              borderRight: "1px solid var(--ds-border)",
            }}
          >
            <div
              className="flex h-14 items-center justify-between px-4"
              style={{ borderBottom: "1px solid var(--ds-border)" }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Image
                  src="/spice-route-logo.webp"
                  alt="SpiceRoute"
                  width={32}
                  height={32}
                  priority
                  className="h-8 w-8 flex-shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <p
                    className="text-sm font-semibold leading-tight"
                    style={{ color: "var(--ds-text)" }}
                  >
                    SpiceRoute
                  </p>
                  <p
                    className="text-[10px] leading-tight"
                    style={{ color: "var(--ds-text-3)" }}
                  >
                    Super Admin
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-2 transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]"
                style={{ color: "var(--ds-text-2)" }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 p-3">
              <p
                className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: "var(--ds-text-3)" }}
              >
                Platform
              </p>
              {(["restaurants", "users", "payments"] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTabChange(t)}
                  className="flex w-full items-center gap-3 rounded px-3 py-3 text-left text-sm font-medium transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]"
                  style={
                    tab === t
                      ? { background: "var(--ds-accent)", color: "#fff" }
                      : { color: "var(--ds-text-2)" }
                  }
                >
                  {t === "restaurants" ? (
                    <Building2 className="h-4 w-4 flex-shrink-0" />
                  ) : t === "users" ? (
                    <Users className="h-4 w-4 flex-shrink-0" />
                  ) : (
                    <CreditCard className="h-4 w-4 flex-shrink-0" />
                  )}
                  {t === "restaurants"
                    ? "Restaurants"
                    : t === "users"
                      ? "Users"
                      : "Payment Reviews"}
                </button>
              ))}
            </nav>

            <div
              className="flex items-center gap-3 p-4"
              style={{ borderTop: "1px solid var(--ds-border)" }}
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ background: "var(--ds-accent)" }}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-xs font-medium"
                  style={{ color: "var(--ds-text)" }}
                >
                  {user.name}
                </p>
                <p
                  className="text-[10px]"
                  style={{ color: "var(--ds-text-3)" }}
                >
                  Super Admin
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Sign out"
                className="rounded p-2"
                style={{ color: "var(--ds-text-2)" }}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:flex h-full flex-shrink-0 flex-col transition-[width] duration-200 ${
          sidebarCollapsed ? "w-16" : "w-56"
        }`}
        style={{
          background: "var(--ds-sidebar)",
          borderRight: "1px solid var(--ds-border)",
        }}
      >
        <div
          className={`flex h-14 items-center ${sidebarCollapsed ? "justify-center px-2" : "justify-between px-4"}`}
          style={{ borderBottom: "1px solid var(--ds-border)" }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Image
              src="/spice-route-logo.webp"
              alt="SpiceRoute"
              width={32}
              height={32}
              priority
              className="h-8 w-8 flex-shrink-0 object-contain"
            />

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p
                  className="truncate text-sm font-semibold leading-tight"
                  style={{ color: "var(--ds-text)" }}
                >
                  SpiceRoute
                </p>
                <p
                  className="text-[10px] leading-tight"
                  style={{ color: "var(--ds-text-3)" }}
                >
                  Super Admin
                </p>
              </div>
            )}
          </div>
          {!sidebarCollapsed && (
            <button
              type="button"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              onClick={() => setSidebarCollapsed(true)}
              className="rounded p-1.5 transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]"
              style={{ color: "var(--ds-text-3)" }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <button
            type="button"
            title="Expand sidebar"
            aria-label="Expand sidebar"
            onClick={() => setSidebarCollapsed(false)}
            className="mx-auto mt-3 rounded p-2 transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]"
            style={{ color: "var(--ds-text-2)" }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        <nav className="flex-1 space-y-1 p-3">
          {!sidebarCollapsed && (
            <p
              className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: "var(--ds-text-3)" }}
            >
              Platform
            </p>
          )}
          {(["restaurants", "users", "payments"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              title={
                sidebarCollapsed
                  ? t === "restaurants"
                    ? "Restaurants"
                    : t === "users"
                      ? "Users"
                      : "Payment Reviews"
                  : undefined
              }
              onClick={() => handleTabChange(t)}
              className={`flex w-full items-center rounded py-2.5 text-sm font-medium transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] ${
                sidebarCollapsed ? "justify-center px-2" : "gap-2.5 px-2.5"
              }`}
              style={
                tab === t
                  ? { background: "var(--ds-accent)", color: "#fff" }
                  : { color: "var(--ds-text-2)" }
              }
            >
              {t === "restaurants" ? (
                <Building2 className="h-4 w-4 flex-shrink-0" />
              ) : t === "users" ? (
                <Users className="h-4 w-4 flex-shrink-0" />
              ) : (
                <CreditCard className="h-4 w-4 flex-shrink-0" />
              )}
              {!sidebarCollapsed && (
                <span>
                  {t === "restaurants"
                    ? "Restaurants"
                    : t === "users"
                      ? "Users"
                      : "Payment Reviews"}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div
          className={`group flex items-center ${sidebarCollapsed ? "justify-center px-2" : "gap-2.5 px-3"} p-3`}
          style={{ borderTop: "1px solid var(--ds-border)" }}
        >
          <div
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ background: "var(--ds-accent)" }}
          >
            {initials}
          </div>
          {!sidebarCollapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-xs font-medium"
                  style={{ color: "var(--ds-text)" }}
                >
                  {user.name}
                </p>
                <p
                  className="truncate text-[10px]"
                  style={{ color: "var(--ds-text-3)" }}
                >
                  Super Admin
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                title={isLoggingOut ? "Signing out…" : "Sign out"}
                aria-label={isLoggingOut ? "Signing out" : "Sign out"}
                disabled={isLoggingOut}
                className="flex h-7 w-7 items-center justify-center rounded opacity-100 transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]"
                style={{ color: "var(--ds-text-3)" }}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header
          className="flex items-center justify-between h-14 px-6 flex-shrink-0"
          style={{
            borderBottom: "1px solid var(--ds-border)",
            background: "var(--ds-bg)",
          }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className="rounded p-2 transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] lg:hidden"
              style={{
                color: "var(--ds-text-2)",
                border: "1px solid var(--ds-border)",
              }}
            >
              <Menu className="h-4 w-4" />
            </button>
            <Shield
              className="h-4 w-4 flex-shrink-0"
              style={{ color: "var(--ds-accent-text)" }}
            />
            <span
              className="truncate text-sm font-semibold"
              style={{ color: "var(--ds-text)" }}
            >
              Admin Console
            </span>
          </div>
          <button
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
            className="flex items-center gap-2 text-xs rounded px-3 py-1.5 transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] disabled:opacity-60"
            style={{
              color: "var(--ds-text-2)",
              border: "1px solid var(--ds-border)",
            }}
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </header>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-6">
          {tabTransitioning && (
            <div
              className="fixed inset-0 z-30 pointer-events-none"
              aria-hidden="true"
            >
              <div
                className="absolute top-14 left-0 right-0 h-0.5 animate-pulse"
                style={{ background: "var(--ds-accent-bright)" }}
              />
            </div>
          )}
          {/* F5.4 — Platform stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard
              label="Restaurants"
              value={stats?.restaurantCount ?? "—"}
              icon={<Building2 className="h-3.5 w-3.5" />}
              loading={statsLoading}
            />
            <StatCard
              label="Total Users"
              value={stats?.userCount ?? "—"}
              icon={<Users className="h-3.5 w-3.5" />}
              loading={statsLoading}
            />
            <StatCard
              label="Feedback Today"
              value={stats?.feedbackToday ?? "—"}
              icon={<MessageSquare className="h-3.5 w-3.5" />}
              loading={statsLoading}
            />
            <StatCard
              label="Total Feedback"
              value={stats?.feedbackTotal ?? "—"}
              icon={<TrendingUp className="h-3.5 w-3.5" />}
              loading={statsLoading}
            />
          </div>

          {/* F5.2 — Restaurant list */}
          {tab === "restaurants" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h2
                  className="text-sm font-semibold"
                  style={{ color: "var(--ds-text)" }}
                >
                  Registered Restaurants
                  {restaurants && (
                    <span
                      className="ml-2 text-xs font-normal"
                      style={{ color: "var(--ds-text-3)" }}
                    >
                      ({filteredRest.length})
                    </span>
                  )}
                </h2>
                <div className="relative">
                  <select
                    aria-label="Filter restaurants by status"
                    className="flex h-9 appearance-none rounded px-3 pr-8 text-xs transition-colors hover:border-[var(--ds-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]"
                    style={selectStyle}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as typeof statusFilter)
                    }
                  >
                    <option value="ALL">All statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3"
                    style={{ color: "var(--ds-text-3)" }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label className="relative block min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: "var(--ds-text-3)" }} />
                  <input type="search" value={restaurantSearch} onChange={(e) => setRestaurantSearch(e.target.value)} placeholder="Search restaurants or owners" aria-label="Search restaurants by name, slug or owner" className="h-9 w-full rounded pl-9 pr-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]" style={searchStyle} />
                </label>
                <select aria-label="Sort restaurants" value={restaurantSortKey} onChange={(e) => setRestaurantSortKey(e.target.value as RestaurantSortKey)} className="h-9 rounded px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]" style={selectStyle}>
                  <option value="createdAt">Sort: Date joined</option><option value="name">Sort: Name</option><option value="ownerName">Sort: Owner</option><option value="branchCount">Sort: Branches</option><option value="feedbackCount">Sort: Feedback</option><option value="status">Sort: Status</option>
                </select>
                <button type="button" onClick={() => setRestaurantSortDirection((d) => d === "asc" ? "desc" : "asc")} aria-label={restaurantSortDirection === "asc" ? "Sort descending" : "Sort ascending"} className="h-9 rounded border px-3 text-xs transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]" style={selectStyle}>{restaurantSortDirection === "asc" ? "Ascending ↑" : "Descending ↓"}</button>
              </div>

              {restLoading && (
                <div
                  className="rounded-md overflow-hidden"
                  style={{
                    border: "1px solid var(--ds-border)",
                    background: "var(--ds-surface)",
                  }}
                >
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 px-4 py-3.5"
                      style={{ borderBottom: "1px solid var(--ds-border)" }}
                    >
                      <Skeleton className="w-8 h-8 rounded flex-shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-36" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                      <Skeleton className="h-6 w-20 rounded" />
                    </div>
                  ))}
                </div>
              )}

              {!restLoading && filteredRest.length === 0 && (
                <div
                  className="rounded-md flex items-center justify-center py-12 text-sm"
                  style={{
                    background: "var(--ds-surface)",
                    border: "1px solid var(--ds-border)",
                    color: "var(--ds-text-3)",
                  }}
                >
                  {restaurantSearch || statusFilter !== "ALL" ? "No restaurants match your filters" : "No restaurants found"}
                </div>
              )}

              {!restLoading && filteredRest.length > 0 && (
                <div
                  className="rounded-md overflow-hidden"
                  style={{
                    border: "1px solid var(--ds-border)",
                    background: "var(--ds-surface)",
                  }}
                >
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead
                        style={{
                          background: "var(--ds-table-header)",
                          borderBottom: "1px solid var(--ds-border)",
                        }}
                      >
                        <tr>
                          {[
                            "Restaurant",
                            "Owner",
                            "Branches",
                            "Feedback",
                            "Status",
                            "Created",
                            "",
                          ].map((h, i) => (
                            <th
                              key={i}
                              className={`px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide ${i >= 2 && i <= 3 ? "hidden md:table-cell" : ""} ${i === 5 ? "hidden lg:table-cell" : ""} ${i === 6 ? "text-right" : ""}`}
                              style={{ color: "var(--ds-text-3)" }}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRest.map((r) => (
                          <tr
                            key={r.id}
                            className="admin-data-row"
                            style={{
                              borderBottom: "1px solid var(--ds-border)",
                            }}
                            
                          >
                            <td className="px-4 py-3">
                              <div>
                                <p
                                  className="text-sm font-medium"
                                  style={{ color: "var(--ds-text)" }}
                                >
                                  {r.name}
                                </p>
                                <p
                                  className="text-xs"
                                  style={{ color: "var(--ds-text-3)" }}
                                >
                                  {r.slug}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div>
                                <p
                                  className="text-sm"
                                  style={{ color: "var(--ds-text-2)" }}
                                >
                                  {r.ownerName ?? "—"}
                                </p>
                                <p
                                  className="text-xs"
                                  style={{ color: "var(--ds-text-3)" }}
                                >
                                  {r.ownerEmail ?? ""}
                                </p>
                              </div>
                            </td>
                            <td
                              className="px-4 py-3 hidden md:table-cell text-sm tabular-nums"
                              style={{ color: "var(--ds-text-2)" }}
                            >
                              {r.branchCount}
                            </td>
                            <td
                              className="px-4 py-3 hidden md:table-cell text-sm tabular-nums"
                              style={{ color: "var(--ds-text-2)" }}
                            >
                              {r.feedbackCount}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium"
                                style={
                                  r.status === "ACTIVE"
                                    ? {
                                        background: "var(--ds-green-muted)",
                                        color: "var(--ds-green-text)",
                                      }
                                    : {
                                        background: "var(--ds-red-muted)",
                                        color: "var(--ds-red-text)",
                                      }
                                }
                              >
                                {r.status === "ACTIVE" ? (
                                  <CheckCircle className="h-3 w-3" />
                                ) : (
                                  <XCircle className="h-3 w-3" />
                                )}
                                {r.status}
                              </span>
                            </td>
                            <td
                              className="px-4 py-3 hidden lg:table-cell text-sm"
                              style={{ color: "var(--ds-text-3)" }}
                            >
                              {formatDate(r.createdAt)}
                            </td>
                            {/* F5.3 — suspend/activate toggle */}
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() =>
                                  handleToggle(r.id, r.status, r.name)
                                }
                                disabled={updateStatus.isPending && updateStatus.variables?.id === r.id}
                                className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                                style={
                                  r.status === "ACTIVE"
                                    ? {
                                        border: "1px solid var(--ds-border-2)",
                                        color: "var(--ds-red-text)",
                                      }
                                    : {
                                        border: "1px solid var(--ds-border-2)",
                                        color: "var(--ds-green-text)",
                                      }
                                }
                              >
                                {updateStatus.isPending &&
                                updateStatus.variables?.id === r.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : r.status === "ACTIVE" ? (
                                  "Suspend"
                                ) : (
                                  "Activate"
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Users tab */}
          {tab === "users" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold" style={{ color: "var(--ds-text)" }}>
                  All Users
                  {users && <span className="ml-2 text-xs font-normal" style={{ color: "var(--ds-text-3)" }}>({filteredUsers.length} of {users.length})</span>}
                </h2>
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <label className="relative block min-w-0 sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: "var(--ds-text-3)" }} />
                    <input type="search" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search users, roles or restaurants" aria-label="Search users by name, email, role or restaurant" className="h-9 w-full rounded pl-9 pr-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]" style={searchStyle} />
                  </label>
                  <select aria-label="Sort users" value={userSortKey} onChange={(e) => setUserSortKey(e.target.value as UserSortKey)} className="h-9 rounded px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]" style={selectStyle}>
                    <option value="createdAt">Sort: Date joined</option><option value="name">Sort: Name</option><option value="email">Sort: Email</option><option value="role">Sort: Role</option><option value="restaurantName">Sort: Restaurant</option><option value="planName">Sort: Plan</option><option value="active">Sort: Status</option>
                  </select>
                  <button type="button" onClick={() => setUserSortDirection((d) => d === "asc" ? "desc" : "asc")} aria-label={userSortDirection === "asc" ? "Sort descending" : "Sort ascending"} className="h-9 rounded border px-3 text-xs transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)]" style={selectStyle}>{userSortDirection === "asc" ? "Ascending ↑" : "Descending ↓"}</button>
                </div>
              </div>

              {usersLoading && (
                <div
                  className="rounded-md overflow-hidden"
                  style={{
                    border: "1px solid var(--ds-border)",
                    background: "var(--ds-surface)",
                  }}
                >
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 px-4 py-3.5"
                      style={{ borderBottom: "1px solid var(--ds-border)" }}
                    >
                      <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!usersLoading && users && filteredUsers.length === 0 && (
                <div className="rounded-md border px-4 py-10 text-center text-sm" style={{ borderColor: "var(--ds-border)", background: "var(--ds-surface)", color: "var(--ds-text-3)" }}>No users match your search.</div>
              )}

              {!usersLoading && users && filteredUsers.length > 0 && (
                <div
                  className="rounded-md overflow-hidden"
                  style={{
                    border: "1px solid var(--ds-border)",
                    background: "var(--ds-surface)",
                  }}
                >
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead
                        style={{
                          background: "var(--ds-table-header)",
                          borderBottom: "1px solid var(--ds-border)",
                        }}
                      >
                        <tr>
                          {[
                            "User",
                            "Email",
                            "Role",
                            "Restaurant",
                            "Plan",
                            "Status",
                            "Joined",
                            "Actions",
                          ].map((h, i) => (
                            <th
                              key={i}
                              className={`px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide ${i === 1 ? "hidden sm:table-cell" : ""} ${i === 3 ? "hidden lg:table-cell" : ""} ${i === 4 ? "hidden md:table-cell" : ""} ${i === 6 ? "text-right" : ""}`}
                              style={{ color: "var(--ds-text-3)" }}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u) => (
                          <tr
                            key={u.id}
                            className="admin-data-row"
                            style={{
                              borderBottom: "1px solid var(--ds-border)",
                            }}
                            
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className="flex items-center justify-center w-7 h-7 rounded-full text-[10px] font-semibold text-white flex-shrink-0"
                                  style={{
                                    background:
                                      u.role === "SUPER_ADMIN"
                                        ? "var(--ds-accent)"
                                        : "var(--ds-elevated)",
                                  }}
                                >
                                  {u.name.charAt(0).toUpperCase()}
                                </div>
                                <span
                                  className="font-medium text-sm"
                                  style={{ color: "var(--ds-text)" }}
                                >
                                  {u.name}
                                </span>
                              </div>
                            </td>
                            <td
                              className="px-4 py-3 hidden sm:table-cell text-sm"
                              style={{ color: "var(--ds-text-2)" }}
                            >
                              {u.email}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className="text-[11px] rounded px-1.5 py-0.5"
                                style={
                                  u.role === "SUPER_ADMIN"
                                    ? {
                                        background: "var(--ds-accent-muted)",
                                        color: "var(--ds-accent-text)",
                                      }
                                    : u.role === "OWNER"
                                      ? {
                                          background: "var(--ds-amber-muted)",
                                          color: "var(--ds-amber-text)",
                                        }
                                      : {
                                          background: "var(--ds-elevated)",
                                          color: "var(--ds-text-2)",
                                        }
                                }
                              >
                                {u.role}
                              </span>
                            </td>
                            <td
                              className="px-4 py-3 hidden lg:table-cell text-sm"
                              style={{ color: "var(--ds-text-3)" }}
                            >
                              {u.restaurantName ?? "—"}
                            </td>
                            <td className="px-4 py-3 hidden md:table-cell">
                              <div className="text-xs">
                                <p style={{ color: "var(--ds-text-2)" }}>
                                  {u.planName ?? "No plan"}
                                </p>
                                <p style={{ color: "var(--ds-text-3)" }}>
                                  {u.planCode ?? u.subscriptionStatus ?? "—"}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className="inline-flex items-center gap-1 text-[11px] rounded px-1.5 py-0.5"
                                style={
                                  u.active
                                    ? {
                                        background: "var(--ds-green-muted)",
                                        color: "var(--ds-green-text)",
                                      }
                                    : {
                                        background: "var(--ds-red-muted)",
                                        color: "var(--ds-red-text)",
                                      }
                                }
                              >
                                {u.active ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td
                              className="px-4 py-3 hidden md:table-cell text-sm"
                              style={{ color: "var(--ds-text-3)" }}
                            >
                              {formatDate(u.createdAt)}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleUserStatusToggle(u.id, u.active, u.name)}
                                  disabled={
                                    u.id === user.id ||
                                    updateAdminUserStatus.isPending ||
                                    deleteAdminUser.isPending
                                  }
                                  className="rounded px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                                  style={{
                                    border: "1px solid var(--ds-border-2)",
                                    color: u.active ? "var(--ds-red-text)" : "var(--ds-green-text)",
                                  }}
                                  title={u.id === user.id ? "You cannot deactivate your own account" : undefined}
                                >
                                  {updateAdminUserStatus.isPending && updateAdminUserStatus.variables?.id === u.id
                                    ? "Saving…"
                                    : u.active ? "Deactivate" : "Reactivate"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUserDelete(u.id, u.name, u.email)}
                                  disabled={
                                    u.id === user.id ||
                                    deleteAdminUser.isPending ||
                                    updateAdminUserStatus.isPending
                                  }
                                  className="rounded px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--ds-red-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                                  style={{
                                    border: "1px solid var(--ds-border-2)",
                                    color: "var(--ds-red-text)",
                                  }}
                                  title={u.id === user.id ? "You cannot delete your own account" : "Permanently delete user"}
                                >
                                  {deleteAdminUser.isPending && deleteAdminUser.variables === u.id
                                    ? "Deleting…"
                                    : "Delete"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payment Reviews tab */}
          {tab === "payments" && <AdminPaymentReviews />}
        </main>
      </div>
    </div>
  );
}
