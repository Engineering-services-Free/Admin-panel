import {
  Activity,
  Bell,
  BriefcaseBusiness,
  BriefcasePlus,
  FileDown,
  FilePlus2,
  FileText,
  FolderKanban,
  Info,
  PanelsTopLeft,
  Phone,
  Plus,
  RefreshCw,
  UserRound,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDashboard } from "@/hooks/services/useDashboard";
import { getErrorMessage } from "@/lib/getErrorMessage";
import type {
  DashboardActivity,
  DashboardData,
  DashboardPeriod,
} from "@/typings/dashboard.typings";
import { CareerAnalytics } from "./CareerAnalytics";

const DashboardAnalytics = lazy(() =>
  import("./DashboardAnalytics").then((module) => ({
    default: module.DashboardAnalytics,
  })),
);

const periods: Array<{ value: DashboardPeriod; label: string }> = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
];

const moduleCards = [
  {
    key: "services",
    title: "Services",
    href: "/services",
    icon: BriefcaseBusiness,
  },
  {
    key: "projects",
    title: "Projects",
    href: "/projects",
    icon: FolderKanban,
  },
  { key: "clients", title: "Clients", href: "/clients", icon: Users },
  { key: "blogs", title: "Blogs", href: "/blogs", icon: FileText },
  { key: "documents", title: "Documents", href: "/documents", icon: FileDown },
  {
    key: "careerPosts",
    title: "Career posts",
    href: "/career-posts",
    icon: BriefcasePlus,
  },
  {
    key: "applications",
    title: "Applications",
    href: "/applicants",
    icon: UsersRound,
  },
  {
    key: "careerCategories",
    title: "Career categories",
    href: "/career-posts/career-category",
    icon: BriefcaseBusiness,
  },
  { key: "aboutPages", title: "About page", href: "/about", icon: Info },
  {
    key: "founderProfiles",
    title: "Founder profiles",
    href: "/founder",
    icon: UserRound,
  },
  {
    key: "landingPages",
    title: "Landing page",
    href: "/landing-page",
    icon: PanelsTopLeft,
  },
  {
    key: "contactProfiles",
    title: "Contact profile",
    href: "/contact",
    icon: Phone,
  },
] as const;

const quickActions = [
  { label: "New service", href: "/services/create", icon: Plus },
  { label: "New project", href: "/projects/create", icon: FolderKanban },
  { label: "New blog", href: "/blogs/create", icon: FilePlus2 },
  { label: "New client", href: "/clients/create", icon: Users },
  {
    label: "New career post",
    href: "/career-posts/create",
    icon: BriefcasePlus,
  },
  { label: "Add document", href: "/documents/create", icon: FileDown },
] as const;

const comparisonLabels: Record<DashboardPeriod, string> = {
  today: "yesterday",
  "7d": "previous 7 days",
  "30d": "previous 30 days",
  "90d": "previous 90 days",
};

function getComparisonSummary(
  current: number,
  previous: number,
  period: DashboardPeriod,
) {
  if (previous === 0) {
    return current === 0
      ? "No new records in this range"
      : `${current} new · no previous ${comparisonLabels[period]} baseline`;
  }

  const percentage = ((current - previous) / previous) * 100;
  const formattedPercentage = `${percentage > 0 ? "+" : ""}${percentage.toFixed(0)}%`;
  return `${current} new vs ${previous} · ${formattedPercentage} vs ${comparisonLabels[period]}`;
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatStatus(status: string) {
  return status.replace(/([a-z])([A-Z])/g, "$1 $2");
}

function MetricCard({
  title,
  value,
  href,
  icon: Icon,
  comparison,
  period,
}: {
  title: string;
  value: number | undefined;
  href: string;
  icon: LucideIcon;
  comparison: { current: number; previous: number } | undefined;
  period: DashboardPeriod;
}) {
  return (
    <Link
      to={href}
      className="group rounded-xl border bg-background p-4 shadow-sm transition-colors hover:border-primary/50 hover:bg-accent/40"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <Icon className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums">
        {value === undefined ? "—" : value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">Lifetime records</p>
      {comparison && (
        <p
          className="mt-2 text-xs text-muted-foreground"
          title={`New records in this range compared with ${comparisonLabels[period]}.`}
        >
          {getComparisonSummary(
            comparison.current,
            comparison.previous,
            period,
          )}
        </p>
      )}
    </Link>
  );
}

function ActivityRow({ item }: { item: DashboardActivity }) {
  return (
    <li>
      <Link
        to={item.href}
        className="flex items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-accent/50"
      >
        <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Activity className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {item.action} · {item.module}
            </span>
            {item.status && (
              <Badge variant="outline" className="capitalize">
                {formatStatus(item.status)}
              </Badge>
            )}
          </span>
          <span className="mt-1 block truncate text-sm font-medium">
            {item.title}
          </span>
          {item.description && (
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {item.description}
            </span>
          )}
          <time
            className="mt-1 block text-xs text-muted-foreground"
            dateTime={item.timestamp}
          >
            {formatTimestamp(item.timestamp)}
          </time>
        </span>
      </Link>
    </li>
  );
}

function ActivityPanel({
  data,
  isLoading,
}: {
  data?: DashboardData;
  isLoading: boolean;
}) {
  return (
    <section className="rounded-xl border bg-background p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Recent activity</h2>
          <p className="text-sm text-muted-foreground">
            Latest record creations and updates in the selected date range.
          </p>
        </div>
        <Activity className="mt-1 size-5 shrink-0 text-muted-foreground" />
      </div>
      {isLoading && !data ? (
        <p className="mt-5 text-sm text-muted-foreground">
          Loading recent activity...
        </p>
      ) : data?.activity.length ? (
        <ul className="mt-3 divide-y">
          {data.activity.map((item) => (
            <ActivityRow key={item.id} item={item} />
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">
          No activity recorded in this period.
        </p>
      )}
      <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
        Activity is derived from persisted record timestamps; deletion events are
        not stored by the current system.
      </p>
    </section>
  );
}

export function Dashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>("30d");
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useDashboard(period);
  const dashboard = data?.data;

  return (
    <div className="space-y-7">
         <section className="rounded-xl border bg-background p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">Quick actions</h2>
            <p className="text-sm text-muted-foreground">
              Create or review records using existing Admin Panel workflows.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickActions.map(({ label, href, icon: Icon }) => (
              <Button
                key={href}
                render={<Link to={href} />}
                variant="outline"
                size="sm"
              >
                <Icon />
                {label}
              </Button>
            ))}
            <Button
              render={<Link to="/applicants" />}
              variant="outline"
              size="sm"
            >
              <UsersRound />
              Review applicants
            </Button>
          </div>
        </div>
      </section>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Business overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A live overview of the Admin Panel content and career workflows.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dashboard
              ? `Last updated ${formatTimestamp(dashboard.lastUpdated)}`
              : "Dashboard data refreshes automatically every 30 seconds."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dashboard && dashboard.counts.unreadNotifications > 0 && (
            <div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
              <Bell className="size-4 text-muted-foreground" />
              <span>
                {dashboard.counts.unreadNotifications} unread notification
                {dashboard.counts.unreadNotifications === 1 ? "" : "s"}
              </span>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={isFetching ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>
      </header>

      {isError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-4"
        >
          <p className="text-sm text-destructive">
            {getErrorMessage(error, "Failed to load dashboard data.")}
          </p>
        </div>
      )}

      <section className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {moduleCards.map((card) => (
            <MetricCard
              key={card.key}
              title={card.title}
              value={dashboard?.counts[card.key]}
              href={card.href}
              icon={card.icon}
              comparison={
                dashboard?.periodComparisons[card.key]
              }
              period={period}
            />
          ))}
        </div>
        {isLoading && !dashboard && (
          <p className="text-sm text-muted-foreground">
            Loading database totals...
          </p>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-semibold">Activity analytics</h2>
            <p className="text-sm text-muted-foreground">
              The date range changes activity charts and the recent activity
              feed. Lifetime module totals remain unchanged.
            </p>
          </div>
          <div
            className="flex flex-wrap gap-1 rounded-lg border bg-muted/40 p-1"
            aria-label="Activity date range"
          >
            {periods.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={period === option.value ? "default" : "ghost"}
                aria-pressed={period === option.value}
                onClick={() => setPeriod(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        {dashboard ? (
          <Suspense
            fallback={
              <div className="h-72 animate-pulse rounded-xl border bg-muted/40" />
            }
          >
            <DashboardAnalytics data={dashboard} />
          </Suspense>
        ) : isLoading ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-xl border bg-muted/40"
              />
            ))}
          </div>
        ) : null}
      </section>

      <ActivityPanel data={dashboard} isLoading={isLoading} />

      <CareerAnalytics
        data={dashboard?.career}
        isLoading={isLoading}
        isError={isError}
        error={error}
      />
    </div>
  );
}
