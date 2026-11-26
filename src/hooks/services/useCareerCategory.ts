import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCareerCategory,
  deleteCareerCategory,
  getCareerCategories,
  getCareerCategoryById,
  updateCareerCategory,
} from "@/api/career-category.api";

import type {
  CareerCategoryQuery,
  CreateCareerCategoryInput,
  UpdateCareerCategoryInput,
} from "@/typings/career-category.typings";

export const careerCategoryKeys = {
  all: ["careerCategories"] as const,
  lists: () => [...careerCategoryKeys.all, "list"] as const,
  list: (query: CareerCategoryQuery = {}) =>
    [...careerCategoryKeys.lists(), query] as const,
  details: () => [...careerCategoryKeys.all, "detail"] as const,
  detail: (id: string) => [...careerCategoryKeys.details(), id] as const,
};

export function useCareerCategories(query: CareerCategoryQuery = {}) {
  return useQuery({
    queryKey: careerCategoryKeys.list(query),
    queryFn: () => getCareerCategories(query),
  });
}

export function useCareerCategory(id: string) {
  return useQuery({
    queryKey: careerCategoryKeys.detail(id),
    queryFn: () => getCareerCategoryById(id),
    enabled: Boolean(id),
  });
}

export function useCreateCareerCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCareerCategoryInput) =>
      createCareerCategory(input),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: careerCategoryKeys.all,
      });
    },
  });
}

export function useUpdateCareerCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateCareerCategoryInput;
    }) => updateCareerCategory(id, input),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: careerCategoryKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: careerCategoryKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteCareerCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCareerCategory(id),

    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({
        queryKey: careerCategoryKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: careerCategoryKeys.detail(id),
      });
    },
  });
}
