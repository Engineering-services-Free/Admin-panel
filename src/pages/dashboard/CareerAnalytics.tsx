import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  FilePenLine,
  Inbox,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/getErrorMessage";
import type {
  CareerApplicationStatus,
  CareerPostStatus,
  DashboardCareerData,
} from "@/typings/dashboard.typings";

interface CareerAnalyticsProps {
  data?: DashboardCareerData;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(value),
  );

const formatMonth = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${value}-01T00:00:00.000Z`));

function getStatusLabel(
  status: CareerApplicationStatus | CareerPostStatus,
): string {
  const labels: Record<CareerApplicationStatus | CareerPostStatus, string> = {
    published: "Published",
    draft: "Draft",
    closed: "Closed",
    pending: "New",
    reviewed: "Reviewed",
    shortlisted: "Shortlisted",
    rejected: "Rejected",
  };
  return labels[status];
}

function StatusBadge({
  status,
}: {
  status: CareerApplicationStatus | CareerPostStatus;
}) {
  const variant =
    status === "rejected" || status === "closed"
      ? "destructive"
      : status === "published" || status === "shortlisted"
        ? "default"
        : status === "draft" || status === "reviewed"
          ? "secondary"
          : "outline";

  return <Badge variant={variant}>{getStatusLabel(status)}</Badge>;
}

function AnalyticsPanel({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-background p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function BarRow({
  label,
  count,
  max,
}: {
  label: string;
  count: number;
  max: number;
}) {
  const width = max > 0 ? (count / max) * 100 : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between gap-3 text-sm">
        <span className="truncate text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{count}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

export function CareerAnalytics({
  data,
  isLoading,
  isError,
  error,
}: CareerAnalyticsProps) {
  if (!data) {
    if (isLoading) {
      return (
        <section className="rounded-xl border bg-background p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Career Overview</h2>
          <p className="mt-4 text-sm text-muted-foreground">
            Loading career analytics...
          </p>
        </section>
      );
    }

    if (isError) {
      return (
        <section
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 p-5"
        >
          <h2 className="font-semibold">Career Overview unavailable</h2>
          <p className="mt-2 text-sm text-destructive">
            {getErrorMessage(error, "Failed to load career analytics.")}
          </p>
        </section>
      );
    }

    return null;
  }

  const { overview } = data;
  const metrics = [
    {
      title: "Total Career Posts",
      value: overview.totalPosts,
      icon: BriefcaseBusiness,
    },
    {
      title: "Published Posts",
      value: overview.publishedPosts,
      icon: CheckCircle2,
    },
    { title: "Draft Posts", value: overview.draftPosts, icon: FilePenLine },
    { title: "Closed Posts", value: overview.closedPosts, icon: XCircle },
    {
      title: "Total Applications",
      value: overview.totalApplications,
      icon: Users,
    },
    {
      title: "New Applications",
      value: overview.newApplications,
      icon: Inbox,
    },
    {
      title: "Reviewed Applications",
      value: overview.reviewedApplications,
      icon: Eye,
    },
    {
      title: "Shortlisted",
      value: overview.shortlisted,
      icon: Star,
    },
    { title: "Rejected", value: overview.rejected, icon: XCircle },
  ];

  const applicationStatuses: Array<{
    label: string;
    count: number;
  }> = [
    { label: "New / Pending", count: overview.newApplications },
    { label: "Reviewed", count: overview.reviewedApplications },
    { label: "Shortlisted", count: overview.shortlisted },
    { label: "Rejected", count: overview.rejected },
  ];
  const maxApplicationStatus = Math.max(
    0,
    ...applicationStatuses.map(({ count }) => count),
  );
  const maxApplicationsPerJob = Math.max(
    0,
    ...data.applicationsPerJob.map(({ applicationCount }) => applicationCount),
  );
  const maxMonthlyApplications = Math.max(
    0,
    ...data.applicationTrends.map(({ applications }) => applications),
  );

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Career Overview</h2>
        <p className="text-sm text-muted-foreground">
          Live totals count application records. New applications use the
          pending status; notification read state does not affect recruitment
          status.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.title}
              className="rounded-xl border bg-background p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </p>
                <Icon className="size-5 shrink-0 text-muted-foreground" />
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums">
                {metric.value}
              </p>
              {metric.title === "Published Posts" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {overview.activePublishedPosts} currently active
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <AnalyticsPanel title="Career Post Status">
          <div className="mt-4 space-y-4">
            {data.postStatusCounts.map(({ status, count }) => (
              <BarRow
                key={status}
                label={getStatusLabel(status)}
                count={count}
                max={overview.totalPosts}
              />
            ))}
            {overview.totalPosts === 0 && (
              <p className="text-sm text-muted-foreground">
                No career posts yet.
              </p>
            )}
          </div>
        </AnalyticsPanel>

        <AnalyticsPanel title="Applicant Status Distribution">
          <div className="mt-4 space-y-4">
            {applicationStatuses.map(({ label, count }) => (
              <BarRow
                key={label}
                label={label}
                count={count}
                max={maxApplicationStatus}
              />
            ))}
            {overview.totalApplications === 0 && (
              <p className="text-sm text-muted-foreground">
                No applications received yet.
              </p>
            )}
          </div>
        </AnalyticsPanel>

        <AnalyticsPanel
          title="Recent Career Applications"
          action={
            <Button
              render={<Link to="/applicants" />}
              variant="outline"
              size="sm"
            >
                View all <ArrowUpRight />
            </Button>
          }
        >
          {data.recentApplications.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No applications received yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y">
              {data.recentApplications.map((application) => (
                <li
                  key={application.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {application.applicantName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {application.email}
                    </p>
                    <p className="mt-1 truncate text-sm">
                      {application.jobTitle}
                    </p>
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={application.appliedAt}
                    >
                      {formatDate(application.appliedAt)}
                    </time>
                  </div>
                  <StatusBadge status={application.status} />
                </li>
              ))}
            </ul>
          )}
        </AnalyticsPanel>

        <AnalyticsPanel title="Recent Career Posts">
          {data.recentCareerPosts.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No career posts yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y">
              {data.recentCareerPosts.map((post) => (
                <li
                  key={post.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {post.jobTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {post.applicationCount}{" "}
                      {post.applicationCount === 1 ? "application" : "applications"}
                    </p>
                  </div>
                  <StatusBadge status={post.status} />
                </li>
              ))}
            </ul>
          )}
        </AnalyticsPanel>

        <AnalyticsPanel title="Applications Per Job Position">
          <div className="mt-4 space-y-4">
            {data.applicationsPerJob.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No job positions have received applications yet.
              </p>
            ) : (
              data.applicationsPerJob.map((job) => (
                <BarRow
                  key={job.jobId}
                  label={job.jobTitle}
                  count={job.applicationCount}
                  max={maxApplicationsPerJob}
                />
              ))
            )}
          </div>
        </AnalyticsPanel>

        <AnalyticsPanel title="Applications Over the Last 6 Months">
          {overview.totalApplications === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No application history yet.
            </p>
          ) : (
            <div className="mt-4 grid h-36 grid-cols-6 items-end gap-3">
              {data.applicationTrends.map((trend) => {
                const height =
                  maxMonthlyApplications > 0
                    ? Math.max(
                        trend.applications > 0 ? 8 : 0,
                        (trend.applications / maxMonthlyApplications) * 100,
                      )
                    : 0;
                return (
                  <div
                    key={trend.month}
                    className="flex h-full flex-col items-center justify-end gap-2"
                    title={`${formatMonth(trend.month)}: ${trend.applications} applications`}
                  >
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {trend.applications}
                    </span>
                    <div className="flex h-24 w-full items-end rounded-t bg-muted">
                      <div
                        className="w-full rounded-t bg-primary"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {formatMonth(trend.month)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </AnalyticsPanel>
      </div>
    </section>
  );
}
