import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";

import { useCareerPosts } from "@/hooks/services/useCareerpost";
import { useCareerCategories } from "@/hooks/services/useCareerCategory";

import type { CareerPost, CareerPostQuery } from "@/typings/careerpost.typings";

import { CareerPostFilters } from "./components/CareerPostFilters";
import { CareerPostTable } from "./components/CareerPostTable";
import { useNavigate } from "react-router-dom";

const defaultFilters: CareerPostQuery = {
  page: 1,
  limit: 10,
  sortBy: "postedAt",
  sortOrder: "desc",
};

export const Careers = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<CareerPostQuery>(defaultFilters);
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
    navigate(`/career-posts/${post.id}/edit`);
  };

  const handleView = (post: CareerPost) => {
    navigate(`/career-posts/${post.id}`);
  };

  const handleCreatePost = () => {
    navigate("/career-posts/create");
  };
  const handleCreateCategory = () => {
    navigate("/career-posts/career-category");
  };

  return (
    <div>
      <PageHeader
        title="Careers"
        description="Manage career posts and categories."
        actions={
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            <Button type="button" onClick={handleCreatePost}>
              Create Career Post
            </Button>
            <Button
              onClick={handleCreateCategory}
              type="button"
              variant="outline"
            >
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
          onView={handleView}
        />
      </div>
    </div>
  );
};
