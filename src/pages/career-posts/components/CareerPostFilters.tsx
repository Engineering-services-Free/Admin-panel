import type { CareerPostQuery } from "@/typings/careerpost.typings";
import type { CareerCategory } from "@/typings/career-category.typings";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CareerPostFiltersProps {
  filters: CareerPostQuery;
  categories: CareerCategory[];
  onFilterChange: (filters: CareerPostQuery) => void;
  onResetFilters: () => void;
}

export const CareerPostFilters = ({
  filters,
  categories,
  onFilterChange,
  onResetFilters,
}: CareerPostFiltersProps) => {
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({
      ...filters,
      search: event.target.value || undefined,
    });
  };

  const handleCategoryChange = (value: string | null) => {
    if (value === null) {
      return;
    }

    onFilterChange({
      ...filters,
      jobCategory: value === "all" ? undefined : value,
    });
  };

  const handleJobTypeChange = (value: string | null) => {
    if (value === null) {
      return;
    }

    onFilterChange({
      ...filters,
      jobType:
        value === "all" ? undefined : (value as CareerPostQuery["jobType"]),
    });
  };

  const handleStatusChange = (value: string | null) => {
    if (value === null) {
      return;
    }

    onFilterChange({
      ...filters,
      status:
        value === "all" ? undefined : (value as CareerPostQuery["status"]),
    });
  };

  const handleSortOrderChange = (value: string | null) => {
    if (value === null) {
      return;
    }

    onFilterChange({
      ...filters,
      sortOrder: value === "asc" ? "asc" : "desc",
    });
  };

  const categoryValue =
    typeof filters.jobCategory === "string" ? filters.jobCategory : "all";
  const jobTypeValue =
    typeof filters.jobType === "string" ? filters.jobType : "all";

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="flex w-full flex-col gap-2 sm:w-64">
        <label htmlFor="career-search" className="text-sm font-medium">
          Search
        </label>
        <Input
          id="career-search"
          type="text"
          placeholder="Search job title or description"
          value={filters.search ?? ""}
          onChange={handleSearchChange}
        />
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto">
        <label htmlFor="career-category" className="text-sm font-medium">
          Category
        </label>
        <Select value={categoryValue} onValueChange={handleCategoryChange}>
          <SelectTrigger id="career-category" className="w-full sm:w-48">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.jobcategory}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto">
        <label htmlFor="career-job-type" className="text-sm font-medium">
          Job type
        </label>
        <Select value={jobTypeValue} onValueChange={handleJobTypeChange}>
          <SelectTrigger id="career-job-type" className="w-full sm:w-40">
            <SelectValue placeholder="All job types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All job types</SelectItem>
            <SelectItem value="FullTime">Full time</SelectItem>
            <SelectItem value="PartTime">Part time</SelectItem>
            <SelectItem value="Contract">Contract</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto">
        <label htmlFor="career-status" className="text-sm font-medium">
          Status
        </label>
        <Select
          value={filters.status ?? "all"}
          onValueChange={handleStatusChange}
        >
          <SelectTrigger id="career-status" className="w-full sm:w-36">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto">
        <label htmlFor="career-sort-order" className="text-sm font-medium">
          Sort order
        </label>
        <Select
          value={filters.sortOrder ?? "desc"}
          onValueChange={handleSortOrderChange}
        >
          <SelectTrigger id="career-sort-order" className="w-full sm:w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Descending</SelectItem>
            <SelectItem value="asc">Ascending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="w-full sm:ml-auto sm:w-auto">
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={onResetFilters}
        >
          Reset filters
        </Button>
      </div>
    </div>
  );
};
