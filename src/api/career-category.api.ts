import { apiClient } from "./client";

import type {
  CareerCategory,
  CareerCategoryQuery,
  CreateCareerCategoryInput,
  CreateCareerCategoryResponse,
  DeleteCareerCategoryResponse,
  GetCareerCategoriesResponse,
  GetCareerCategoryResponse,
  UpdateCareerCategoryInput,
  UpdateCareerCategoryResponse,
} from "../typings/career-category.typings";

type RawCareerCategory = Omit<CareerCategory, "id"> & {
  id?: string;
  _id?: string;
};

function normalizeCareerCategory(raw: RawCareerCategory): CareerCategory {
  const { _id, id, ...rest } = raw;

  return {
    ...rest,
    id: id ?? _id ?? "",
  };
}

function buildCareerCategoryQuery(query: CareerCategoryQuery = {}): string {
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

export function getCareerCategories(
  query: CareerCategoryQuery = {},
): Promise<GetCareerCategoriesResponse> {
  return apiClient
    .get<GetCareerCategoriesResponse>(
      `/careers/categories${buildCareerCategoryQuery(query)}`,
    )
    .then((response) => ({
      ...response.data,
      data: response.data.data.map(normalizeCareerCategory),
    }));
}

export function getCareerCategoryById(
  id: string,
): Promise<GetCareerCategoryResponse> {
  return apiClient
    .get<
      Omit<GetCareerCategoryResponse, "data"> & {
        data: RawCareerCategory;
      }
    >(`/careers/admin/categories/${id}`)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerCategory(response.data.data),
    }));
}

export function createCareerCategory(
  input: CreateCareerCategoryInput,
): Promise<CreateCareerCategoryResponse> {
  return apiClient
    .post<
      Omit<CreateCareerCategoryResponse, "data"> & {
        data: RawCareerCategory;
      }
    >("/careers/admin/categories", input)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerCategory(response.data.data),
    }));
}

export function updateCareerCategory(
  id: string,
  input: UpdateCareerCategoryInput,
): Promise<UpdateCareerCategoryResponse> {
  return apiClient
    .patch<
      Omit<UpdateCareerCategoryResponse, "data"> & {
        data: RawCareerCategory;
      }
    >(`/careers/admin/categories/${id}`, input)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerCategory(response.data.data),
    }));
}

export function deleteCareerCategory(
  id: string,
): Promise<DeleteCareerCategoryResponse> {
  return apiClient
    .delete<
      Omit<DeleteCareerCategoryResponse, "data"> & {
        data: RawCareerCategory;
      }
    >(`/careers/admin/categories/${id}`)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerCategory(response.data.data),
    }));
}
