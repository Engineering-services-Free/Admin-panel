import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";

import { useCareerApplies } from "@/hooks/services/useCareerApply";

import type {
  CareerApply,
  CareerApplyQuery,
} from "@/typings/career-apply.typings";

import { CareerApplicationFilters } from "../career-apply/components/CareerApplicationFilters";
import { CareerApplicationTable } from "../career-apply/components/CareerApplicationTable";
import { CareerApplicationDetails } from "../career-apply/components/CareerApplicationDetails";

const defaultFilters: CareerApplyQuery = {
  page: 1,
  limit: 10,
  sortBy: "appliedAt",
  sortOrder: "desc",
};

export const CareerApplications = () => {
  const navigate = useNavigate();

  const [filters, setFilters] = useState<CareerApplyQuery>(defaultFilters);

  const [selectedApplication, setSelectedApplication] =
    useState<CareerApply | null>(null);

  const careerApplicationsQuery = useCareerApplies(filters);

  const applications = careerApplicationsQuery.data?.data ?? [];
  const pagination = careerApplicationsQuery.data?.pagination;

  const handleFilterChange = (updatedFilters: CareerApplyQuery) => {
    setFilters({
      ...updatedFilters,
      page: 1,
    });
  };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
  };

  const handlePageChange = (page: number) => {
    setFilters((previous) => ({
      ...previous,
      page,
    }));
  };

  const handleViewApplication = (application: CareerApply) => {
    setSelectedApplication(application);
  };

  const handleCloseApplication = () => {
    setSelectedApplication(null);
  };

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
          <li aria-current="page" className="font-medium text-foreground">
            Applications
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

  return (
    <div className="space-y-6">
      {pageNavigation}

      <PageHeader
        title="Career Applications"
        description="Review and manage applicant applications."
        actions={
          pagination ? (
            <div className="rounded-md border bg-background px-3 py-2 text-sm text-muted-foreground">
              {pagination.total} total applications
            </div>
          ) : null
        }
      />

      <CareerApplicationFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
      />

      <CareerApplicationTable
        applications={applications}
        pagination={pagination}
        filters={filters}
        isLoading={careerApplicationsQuery.isLoading}
        isFetching={careerApplicationsQuery.isFetching}
        isPlaceholderData={careerApplicationsQuery.isPlaceholderData}
        isError={careerApplicationsQuery.isError}
        onPageChange={handlePageChange}
        onViewApplication={handleViewApplication}
      />

      <CareerApplicationDetails
        application={selectedApplication}
        onClose={handleCloseApplication}
      />
    </div>
  );
};
