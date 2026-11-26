import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";

import { useCareerPosts } from "@/hooks/services/useCareerpost";
import { useCareerCategories } from "@/hooks/services/useCareerCategory";

import type { CareerPost, CareerPostQuery } from "@/typings/careerpost.typings";

import { CareerPostFilters } from "./components/CareerPostFilters";
import { CareerPostTable } from "./components/CareerPostTable";

const defaultFilters: CareerPostQuery = {
  page: 1,
  limit: 10,
  sortBy: "postedAt",
  sortOrder: "desc",
};

export const Careers = () => {
  const [filters, setFilters] = useState<CareerPostQuery>(defaultFilters);
  const [editingPost, setEditingPost] = useState<CareerPost | null>(null);

  const careerPostsQuery = useCareerPosts(filters);

  const careerCategoriesQuery = useCareerCategories({
    page: 1,
    limit: 100,
    sortBy: "jobcategory",
    sortOrder: "asc",
  });

  const posts = careerPostsQuery.data?.data ?? [];
  const categories = careerCategoriesQuery.data?.data ?? [];
  const pagination = careerPostsQuery.data?.pagination;

  const handleFilterChange = (updatedFilters: CareerPostQuery) => {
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

  const handleEdit = (post: CareerPost) => {
    setEditingPost(post);
  };

  return (
    <div>
      <PageHeader
        title="Careers"
        description="Manage career posts and categories."
        actions={
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            <Button type="button">Create Career Post</Button>
            <Button type="button" variant="outline">
              Create Career Category
            </Button>
          </div>
        }
      />

      <div className="space-y-6">
        <CareerPostFilters
          filters={filters}
          categories={categories}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />

        <CareerPostTable
          posts={posts}
          categories={categories}
          pagination={pagination}
          isLoading={careerPostsQuery.isLoading}
          isError={careerPostsQuery.isError}
          onPageChange={handlePageChange}
          onEdit={handleEdit}
        />

        {editingPost ? (
          <div className="rounded-lg border bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">
              Editing:{" "}
              <strong className="font-medium text-foreground">
                {editingPost.jobTitle}
              </strong>
            </p>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => setEditingPost(null)}
            >
              Close
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
