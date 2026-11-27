import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  FolderOpen,
  Loader2,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/PageHeader";
import { DeleteConfirmDialog } from "@/components/common/DeleteConfirmDialog";
import { notifyError } from "@/lib/notify";

import {
  useCareerCategories,
  useCreateCareerCategory,
  useDeleteCareerCategory,
  useUpdateCareerCategory,
} from "@/hooks/services/useCareerCategory";

import type { CareerCategory } from "@/typings/career-category.typings";

const categoryColors = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-violet-500 to-purple-600",
  "from-cyan-500 to-sky-600",
];

const getCategoryColor = (index: number) =>
  categoryColors[index % categoryColors.length];

export const Careercategory = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState<CareerCategory | null>(
    null,
  );
  const [editingValue, setEditingValue] = useState("");
  const [categoryToDelete, setCategoryToDelete] =
    useState<CareerCategory | null>(null);

  const careerCategoriesQuery = useCareerCategories({
    page: 1,
    limit: 100,
    search: search || undefined,
    sortBy: "jobcategory",
    sortOrder: "asc",
  });

  const createCareerCategory = useCreateCareerCategory();
  const updateCareerCategory = useUpdateCareerCategory();
  const deleteCareerCategory = useDeleteCareerCategory();

  const categories = careerCategoriesQuery.data?.data ?? [];
  const total = careerCategoriesQuery.data?.pagination.total ?? 0;

  const handleCreateCategory = (event: React.FormEvent) => {
    event.preventDefault();

    const value = newCategory.trim();

    if (!value) return;

    createCareerCategory.mutate(
      { jobcategory: value },
      { onSuccess: () => setNewCategory("") },
    );
  };

  const handleUpdateCategory = () => {
    if (!editingCategory) return;

    const value = editingValue.trim();

    if (!value || value === editingCategory.jobcategory) {
      setEditingCategory(null);
      return;
    }

    updateCareerCategory.mutate(
      {
        id: editingCategory.id,
        input: { jobcategory: value },
      },
      {
        onSuccess: () => {
          setEditingCategory(null);
          setEditingValue("");
        },
      },
    );
  };

  const confirmDelete = () => {
    if (!categoryToDelete) return;

    deleteCareerCategory.mutate(categoryToDelete.id, {
      onError: (error) =>
        notifyError(error, "Unable to delete career category."),
      onSettled: () => setCategoryToDelete(null),
    });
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
            Categories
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
        title="Career Categories"
        description="Organize career posts by job category."
        actions={
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories"
              className="w-full min-w-[220px] pl-9"
            />
          </div>
        }
      />

      <Card>
        <CardContent>
          <form
            onSubmit={handleCreateCategory}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-2">
              <Label htmlFor="jobcategory">Category name</Label>
              <Input
                id="jobcategory"
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
                placeholder="e.g. Engineering, Design, Marketing"
                maxLength={100}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={
                createCareerCategory.isPending || newCategory.trim() === ""
              }
            >
              {createCareerCategory.isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  Creating...
                </>
              ) : (
                "Add category"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>All categories</CardTitle>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "category" : "categories"} available
          </p>
        </CardHeader>

        <CardContent>
          {careerCategoriesQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-24 rounded-lg" />
              ))}
            </div>
          ) : careerCategoriesQuery.isError ? (
            <p className="py-6 text-center text-sm text-destructive">
              Failed to load career categories.
            </p>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="rounded-full bg-muted p-4">
                <FolderOpen className="size-6 text-muted-foreground" />
              </div>

              <h3 className="text-base font-semibold">No categories found</h3>

              <p className="max-w-sm text-sm text-muted-foreground">
                {search
                  ? "No category matches your search. Try a different keyword."
                  : "Create your first career category to organize job posts."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => {
                const isEditing = editingCategory?.id === category.id;

                return (
                  <div
                    key={category.id}
                    className="group relative overflow-hidden rounded-xl border bg-card p-4 transition hover:shadow-md"
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${getCategoryColor(index)}`}
                    />

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <Input
                            value={editingValue}
                            onChange={(event) =>
                              setEditingValue(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") handleUpdateCategory();
                              if (event.key === "Escape") {
                                setEditingCategory(null);
                                setEditingValue("");
                              }
                            }}
                            maxLength={100}
                            autoFocus
                          />
                        ) : (
                          <h3 className="truncate text-base font-semibold">
                            {category.jobcategory}
                          </h3>
                        )}

                        <p className="mt-1 text-xs text-muted-foreground">
                          Created on{" "}
                          {new Date(category.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        {isEditing ? (
                          <>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              title="Save category"
                              aria-label="Save category"
                              disabled={updateCareerCategory.isPending}
                              onClick={handleUpdateCategory}
                            >
                              {updateCareerCategory.isPending ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <Check className="size-4 text-emerald-600" />
                              )}
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              title="Cancel editing"
                              aria-label="Cancel editing"
                              onClick={() => {
                                setEditingCategory(null);
                                setEditingValue("");
                              }}
                            >
                              <X className="size-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              title="Edit category"
                              aria-label={`Edit ${category.jobcategory}`}
                              className="opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                              onClick={() => {
                                setEditingCategory(category);
                                setEditingValue(category.jobcategory);
                              }}
                            >
                              <Pencil className="size-4" />
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              title="Delete category"
                              aria-label={`Delete ${category.jobcategory}`}
                              disabled={deleteCareerCategory.isPending}
                              className="opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                              onClick={() => setCategoryToDelete(category)}
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <DeleteConfirmDialog
        open={categoryToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setCategoryToDelete(null);
        }}
        title="Delete career category?"
        itemName={categoryToDelete?.jobcategory}
        isDeleting={deleteCareerCategory.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
};
