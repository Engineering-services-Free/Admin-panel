import { useNavigate, useParams } from "react-router-dom";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import {
  CareerPostForm,
  toFormValues,
} from "../career-posts/components/CareerPostForm";

import {
  useCareerPost,
  useCreateCareerPost,
  useUpdateCareerPost,
} from "@/hooks/services/useCareerpost";

import { useCareerCategories } from "@/hooks/services/useCareerCategory";

import type {
  CreateCareerPostInput,
  UpdateCareerPostInput,
} from "@/typings/careerpost.typings";

import type { CareerPostFormValues } from "../career-posts/components/CareerPostForm";

import { formatSalary } from "./utils/salary.utils";

const buildCreatePayload = (
  values: CareerPostFormValues,
): CreateCareerPostInput => ({
  jobTitle: values.jobTitle,
  jobCategory: values.jobCategory,
  shortDescription: values.shortDescription,
  jobType: values.jobType,
  detailDescription: values.detailDescription,
  status: values.status,
  location: values.location || undefined,
  experience: values.experience || undefined,
  salary: formatSalary(values.salaryFrom, values.salaryTo),
  applicationDeadline: values.applicationDeadline
    ? new Date(values.applicationDeadline).toISOString()
    : undefined,
  requirements: values.requirements.length ? values.requirements : undefined,
  responsibilities: values.responsibilities.length
    ? values.responsibilities
    : undefined,
  postedAt: values.postedAt
    ? new Date(values.postedAt).toISOString()
    : undefined,
});

const buildUpdatePayload = (
  values: CareerPostFormValues,
): UpdateCareerPostInput => ({
  jobTitle: values.jobTitle,
  jobCategory: values.jobCategory,
  shortDescription: values.shortDescription,
  jobType: values.jobType,
  detailDescription: values.detailDescription,
  status: values.status,
  location: values.location || undefined,
  experience: values.experience || undefined,
  salary: formatSalary(values.salaryFrom, values.salaryTo),
  applicationDeadline: values.applicationDeadline
    ? new Date(values.applicationDeadline).toISOString()
    : undefined,
  requirements: values.requirements.length ? values.requirements : undefined,
  responsibilities: values.responsibilities.length
    ? values.responsibilities
    : undefined,
  postedAt: values.postedAt
    ? new Date(values.postedAt).toISOString()
    : undefined,
});

export const CareerFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const careerPostQuery = useCareerPost(id ?? "");

  const careerCategoriesQuery = useCareerCategories({
    page: 1,
    limit: 100,
    sortBy: "jobcategory",
    sortOrder: "asc",
  });

  const createCareerPost = useCreateCareerPost();
  const updateCareerPost = useUpdateCareerPost();

  const categories = careerCategoriesQuery.data?.data ?? [];
  const careerPost = careerPostQuery.data?.data;

  const isSubmitting = createCareerPost.isPending || updateCareerPost.isPending;

  const handleSubmit = (values: CareerPostFormValues) => {
    if (isEditMode && id) {
      updateCareerPost.mutate(
        {
          id,
          input: buildUpdatePayload(values),
        },
        {
          onSuccess: () => {
            navigate("/career-posts");
          },
        },
      );

      return;
    }

    createCareerPost.mutate(buildCreatePayload(values), {
      onSuccess: () => {
        navigate("/career-posts");
      },
    });
  };

  if (isEditMode && careerPostQuery.isLoading) {
    return (
      <div className="p-6 text-sm text-gray-600">Loading career post...</div>
    );
  }

  if (isEditMode && careerPostQuery.isError) {
    return (
      <div className="p-6 text-sm text-red-600">
        Failed to load career post.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEditMode ? "Edit Career Post" : "Create Career Post"}
        description="Fill in the details for this job posting."
        actions={
          <div className="flex gap-2">
            <Button type="submit" form="career-form">
              {isEditMode ? "Save changes" : "Create post"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/career-posts")}
            >
              Cancel
            </Button>
          </div>
        }
      />

      <CareerPostForm
        categories={categories}
        initialValues={careerPost}
        isSubmitting={isSubmitting}
        submitLabel={isEditMode ? "Save changes" : "Create post"}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/career-posts")}
      />
    </div>
  );
};
