import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCareerPost,
  deleteCareerPost,
  getCareerPostById,
  getCareerPosts,
  getPublicCareerPostById,
  getPublicCareerPosts,
  updateCareerPost,
} from "@/api/career-post.api";

import type {
  CareerPostQuery,
  CreateCareerPostInput,
  PublicCareerPostQuery,
  UpdateCareerPostInput,
} from "@/typings/careerpost.typings";

export const careerPostKeys = {
  all: ["careerPosts"] as const,
  lists: () => [...careerPostKeys.all, "list"] as const,
  list: (query: CareerPostQuery = {}) =>
    [...careerPostKeys.lists(), query] as const,
  details: () => [...careerPostKeys.all, "detail"] as const,
  detail: (id: string) => [...careerPostKeys.details(), id] as const,
  publicLists: () => ["publicCareerPosts", "list"] as const,
  publicList: (query: PublicCareerPostQuery = {}) =>
    [...careerPostKeys.publicLists(), query] as const,
  publicDetails: () => ["publicCareerPosts", "detail"] as const,
  publicDetail: (id: string) =>
    [...careerPostKeys.publicDetails(), id] as const,
};

export function useCareerPosts(query: CareerPostQuery = {}) {
  return useQuery({
    queryKey: careerPostKeys.list(query),
    queryFn: () => getCareerPosts(query),
  });
}

export function useCareerPost(id: string) {
  return useQuery({
    queryKey: careerPostKeys.detail(id),
    queryFn: () => getCareerPostById(id),
    enabled: Boolean(id),
  });
}

export function usePublicCareerPosts(query: PublicCareerPostQuery = {}) {
  return useQuery({
    queryKey: careerPostKeys.publicList(query),
    queryFn: () => getPublicCareerPosts(query),
  });
}

export function usePublicCareerPost(id: string) {
  return useQuery({
    queryKey: careerPostKeys.publicDetail(id),
    queryFn: () => getPublicCareerPostById(id),
    enabled: Boolean(id),
  });
}

export function useCreateCareerPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCareerPostInput) => createCareerPost(input),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({
        queryKey: careerPostKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: careerPostKeys.publicLists(),
      });
    },
  });
}

export function useUpdateCareerPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCareerPostInput }) =>
      updateCareerPost(id, input),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({
        queryKey: careerPostKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: careerPostKeys.publicLists(),
      });

      queryClient.invalidateQueries({
        queryKey: careerPostKeys.detail(variables.id),
      });

      queryClient.invalidateQueries({
        queryKey: careerPostKeys.publicDetail(variables.id),
      });
    },
  });
}

export function useDeleteCareerPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCareerPost(id),

    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({
        queryKey: careerPostKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: careerPostKeys.publicLists(),
      });

      queryClient.invalidateQueries({
        queryKey: careerPostKeys.detail(id),
      });

      queryClient.invalidateQueries({
        queryKey: careerPostKeys.publicDetail(id),
      });
    },
  });
}
