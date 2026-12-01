import { apiClient } from "./client";

import type {
  CareerApply,
  CareerApplyQuery,
  DeleteCareerApplyResponse,
  GetCareerApplyResponse,
  GetCareerAppliesResponse,
  UpdateCareerApplyInput,
  UpdateCareerApplyResponse,
} from "../typings/career-apply.typings";

type RawCareerApply = Omit<CareerApply, "id"> & {
  id?: string;
  _id?: string;
};

type WithData<Response, Data> = Omit<Response, "data"> & {
  data: Data;
};

function normalizeCareerApply(raw: RawCareerApply): CareerApply {
  const { _id, id, ...rest } = raw;

  return {
    ...rest,
    id: id ?? _id ?? "",
  };
}

function buildCareerApplyQuery(query: CareerApplyQuery = {}): string {
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    searchParams.append(key, String(value));
  });

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export function getCareerApplies(
  query: CareerApplyQuery = {},
): Promise<GetCareerAppliesResponse> {
  return apiClient
    .get<
      WithData<GetCareerAppliesResponse, RawCareerApply[]>
    >(`/careers/admin/applications${buildCareerApplyQuery(query)}`)
    .then((response) => ({
      ...response.data,
      data: response.data.data.map(normalizeCareerApply),
    }));
}

export function getCareerApplyById(
  id: string,
): Promise<GetCareerApplyResponse> {
  return apiClient
    .get<
      WithData<GetCareerApplyResponse, RawCareerApply>
    >(`/careers/admin/applications/${id}`)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerApply(response.data.data),
    }));
}

export function updateCareerApply(
  id: string,
  input: UpdateCareerApplyInput,
): Promise<UpdateCareerApplyResponse> {
  return apiClient
    .patch<
      WithData<UpdateCareerApplyResponse, RawCareerApply>
    >(`/careers/admin/applications/${id}`, input)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerApply(response.data.data),
    }));
}

export function deleteCareerApply(
  id: string,
): Promise<DeleteCareerApplyResponse> {
  return apiClient
    .delete<DeleteCareerApplyResponse>(`/careers/admin/applications/${id}`)
    .then((response) => response.data);
}
