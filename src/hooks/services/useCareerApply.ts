import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  deleteCareerApply,
  getCareerApplyById,
  getCareerApplies,
  updateCareerApply,
} from "@/api/career-apply";

import type {
  CareerApplyQuery,
  UpdateCareerApplyInput,
} from "@/typings/career-apply.typings";

export const careerApplyKeys = {
  all: ["careerApplies"] as const,
  lists: () => [...careerApplyKeys.all, "list"] as const,
  list: (query: CareerApplyQuery = {}) =>
    [...careerApplyKeys.lists(), query] as const,
  details: () => [...careerApplyKeys.all, "detail"] as const,
  detail: (id: string) => [...careerApplyKeys.details(), id] as const,
};

export function useCareerApplies(query: CareerApplyQuery = {}) {
  return useQuery({
    queryKey: careerApplyKeys.list(query),
    queryFn: () => getCareerApplies(query),
    placeholderData: keepPreviousData,
  });
}

export function useCareerApply(id: string) {
  return useQuery({
    queryKey: careerApplyKeys.detail(id),
    queryFn: () => getCareerApplyById(id),
    enabled: Boolean(id),
  });
}

export function useUpdateCareerApply() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateCareerApplyInput;
    }) => updateCareerApply(id, input),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({
        queryKey: careerApplyKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: careerApplyKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteCareerApply() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCareerApply(id),

    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({
        queryKey: careerApplyKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: careerApplyKeys.detail(id),
      });
    },
  });
}
