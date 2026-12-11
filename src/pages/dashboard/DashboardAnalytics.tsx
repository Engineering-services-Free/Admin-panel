import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend, 
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  DashboardActivityTrend,
  DashboardData,
} from "@/typings/dashboard.typings";

const chartColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "oklch(0.62 0.13 200)",
  "oklch(0.62 0.15 260)",
  "oklch(0.64 0.16 330)",
];

const trendSeries: Array<{
  key: keyof Omit<DashboardActivityTrend, "bucket" | "label">;
  name: string;
}> = [
  { key: "services", name: "Services" },
  { key: "projects", name: "Projects" },
  { key: "clients", name: "Clients" },
  { key: "blogs", name: "Blogs" },
  { key: "documents", name: "Documents" },
  { key: "careerPosts", name: "Career posts" },
  { key: "applications", name: "Applications" },
  { key: "sitePages", name: "Site pages" },
];

function getStatusCount(
  counts: DashboardData["statusCounts"]["services"],
  status: string,
) {
  return counts.find((item) => item.status === status)?.count ?? 0;
}

function EmptyChart({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
      {children}
    </div>
  );
}

export function DashboardAnalytics({
  data,
}: {
  data: DashboardData;
}) {
  const { counts } = data;
  const recordDistribution = [
    { name: "Services", value: counts.services },
    { name: "Projects", value: counts.projects },
    { name: "Clients", value: counts.clients },
    { name: "Blogs", value: counts.blogs },
    { name: "Documents", value: counts.documents },
    { name: "Career posts", value: counts.careerPosts },
    { name: "Applications", value: counts.applications },
    { name: "Career categories", value: counts.careerCategories },
  ].filter(({ value }) => value > 0);

  const publishingStatus = [
    {
      module: "Services",
      published: getStatusCount(data.statusCounts.services, "published"),
      draft: getStatusCount(data.statusCounts.services, "draft"),
      archived: getStatusCount(data.statusCounts.services, "archived"),
    },
    {
      module: "Projects",
      published: getStatusCount(data.statusCounts.projects, "published"),
      draft: getStatusCount(data.statusCounts.projects, "draft"),
      archived: getStatusCount(data.statusCounts.projects, "archived"),
    },
    {
      module: "Blogs",
      published: getStatusCount(data.statusCounts.blogs, "published"),
      draft: getStatusCount(data.statusCounts.blogs, "draft"),
      archived: getStatusCount(data.statusCounts.blogs, "archived"),
    },
  ];

  const hasTrendActivity = data.activityTrends.some((point) =>
    trendSeries.some(({ key }) => point[key] > 0),
  );
  const tooltipStyle = {
    backgroundColor: "var(--popover)",
    borderColor: "var(--border)",
    borderRadius: "var(--radius)",
    color: "var(--popover-foreground)",
  };
  const axisTick = {
    fill: "var(--muted-foreground)",
    fontSize: 11,
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Business analytics
        </h2>
        <p className="text-sm text-muted-foreground">
          Collection totals are lifetime counts. The selected date range applies
          to record creation and application activity below.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-xl border bg-background p-5 shadow-sm">
          <div>
            <h3 className="font-semibold">Records by module</h3>
            <p className="text-sm text-muted-foreground">
              Current records in each database collection.
            </p>
          </div>
          {recordDistribution.length === 0 ? (
            <EmptyChart>No records available to chart.</EmptyChart>
          ) : (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={recordDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={2}
                  >
                    {recordDistribution.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend
                    wrapperStyle={{ color: "var(--muted-foreground)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-xl border bg-background p-5 shadow-sm">
          <div>
            <h3 className="font-semibold">Publishing status</h3>
            <p className="text-sm text-muted-foreground">
              Services, projects, and blogs share the same persisted statuses.
            </p>
          </div>
          {publishingStatus.every(
            ({ published, draft, archived }) =>
              published + draft + archived === 0,
          ) ? (
            <EmptyChart>No publishable content records yet.</EmptyChart>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={publishingStatus}
                  layout="vertical"
                  margin={{ top: 8, right: 12, bottom: 8, left: 12 }}
                >
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    horizontal={false}
                  />
                  <XAxis type="number" allowDecimals={false} tick={axisTick} />
                  <YAxis
                    type="category"
                    dataKey="module"
                    width={76}
                    tick={axisTick}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar
                    dataKey="published"
                    stackId="status"
                    fill="var(--chart-1)"
                  />
                  <Bar
                    dataKey="draft"
                    stackId="status"
                    fill="var(--chart-3)"
                  />
                  <Bar
                    dataKey="archived"
                    stackId="status"
                    fill="var(--chart-5)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
