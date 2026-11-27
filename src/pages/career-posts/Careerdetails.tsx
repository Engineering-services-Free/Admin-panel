import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";

import { useCareerPost } from "@/hooks/services/useCareerpost";

import { useCareerCategories } from "@/hooks/services/useCareerCategory";

import { Button } from "@/components/ui/button";
import { htmlToText } from "@/lib/htmlToText";

const statusStyles: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  published: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  closed: "bg-destructive/10 text-destructive dark:bg-destructive/20",
};

const jobTypeLabels: Record<string, string> = {
  FullTime: "Full time",
  PartTime: "Part time",
  Contract: "Contract",
};

const formatDate = (value?: string) => {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const Careerdetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: response, isLoading, isError } = useCareerPost(id ?? "");

  const careerCategoriesQuery = useCareerCategories({
    page: 1,
    limit: 100,
    sortBy: "jobcategory",
    sortOrder: "asc",
  });

  const post = response?.data;
  const categories = careerCategoriesQuery.data?.data ?? [];

  const categoryName =
    categories.find((category) => category.id === post?.jobCategory)
      ?.jobcategory ?? "—";

  const description = post?.detailDescription
    ? htmlToText(post.detailDescription)
    : "";

  const pageNavigation = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex items-center gap-2 text-sm">
          <li>
            <Link
              to="/career-posts"
              className="text-muted-foreground hover:text-foreground"
            >
              Careers
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-4 text-muted-foreground" />
          </li>
          <li
            aria-current="page"
            className="max-w-[18rem] truncate font-medium text-foreground"
          >
            {post?.jobTitle ?? "Career details"}
          </li>
        </ol>
      </nav>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => navigate("/career-posts")}
      >
        <ArrowLeft />
        Back to Careers
      </Button>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {pageNavigation}

        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />

            <p className="text-sm text-muted-foreground">
              Loading job details...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="space-y-6">
        {pageNavigation}

        <div className="flex min-h-[300px] items-center justify-center">
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-center">
            <h2 className="text-lg font-semibold text-destructive">
              Unable to load job details
            </h2>

            <p className="mt-1 text-sm text-destructive">
              The career post may be unavailable or no longer active.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {pageNavigation}

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[post.status]}`}
              >
                {post.status}
              </span>

              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {categoryName}
              </span>

              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {jobTypeLabels[post.jobType] ?? post.jobType}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {post.jobTitle}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {post.shortDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                  />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>

                <span className="text-sm text-foreground">
                  {post.location || "Location not specified"}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>

                <span className="text-sm text-foreground">
                  {post.experience || "Experience not specified"}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 10v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>

                <span className="text-sm text-foreground">
                  {post.salary || "Salary not disclosed"}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-xs rounded-xl border bg-muted/50 p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Posted on
            </p>

            <p className="mt-1 text-sm font-medium text-foreground">
              {formatDate(post.postedAt)}
            </p>

            <div className="mt-4 space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Application deadline
              </p>

              <p className="text-sm font-medium text-foreground">
                {post.applicationDeadline
                  ? formatDate(post.applicationDeadline)
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground">
              Job description
            </h2>

            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground">
              {description || "No detailed description available."}
            </p>
          </section>

          {post.requirements.length > 0 ? (
            <section className="rounded-xl border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground">
                Requirements
              </h2>

              <ul className="mt-4 space-y-3">
                {post.requirements.map((requirement) => (
                  <li
                    key={requirement}
                    className="flex items-start gap-3 text-sm text-foreground"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />

                    <span>{requirement}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {post.responsibilities.length > 0 ? (
            <section className="rounded-xl border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground">
                Responsibilities
              </h2>

              <ul className="mt-4 space-y-3">
                {post.responsibilities.map((responsibility) => (
                  <li
                    key={responsibility}
                    className="flex items-start gap-3 text-sm text-foreground"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />

                    <span>{responsibility}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground">
              Job overview
            </h3>

            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Category
                </dt>

                <dd className="mt-1 text-sm text-foreground">{categoryName}</dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Employment type
                </dt>

                <dd className="mt-1 text-sm text-foreground">
                  {jobTypeLabels[post.jobType] ?? post.jobType}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Location
                </dt>

                <dd className="mt-1 text-sm text-foreground">
                  {post.location || "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Experience
                </dt>

                <dd className="mt-1 text-sm text-foreground">
                  {post.experience || "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Salary
                </dt>

                <dd className="mt-1 text-sm text-foreground">
                  {post.salary || "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Last updated
                </dt>

                <dd className="mt-1 text-sm text-foreground">
                  {formatDate(post.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
