import { apiClient } from "./client";

import type {
  CareerPost,
  CareerPostQuery,
  CreateCareerPostInput,
  CreateCareerPostResponse,
  DeleteCareerPostResponse,
  GetCareerPostResponse,
  GetCareerPostsResponse,
  PublicCareerPostQuery,
  UpdateCareerPostInput,
  UpdateCareerPostResponse,
} from "../typings/careerpost.typings";

type RawCareerPost = Omit<CareerPost, "id"> & {
  id?: string;
  _id?: string;
};

function normalizeCareerPost(raw: RawCareerPost): CareerPost {
  const { _id, id, ...rest } = raw;

  return {
    ...rest,
    id: id ?? _id ?? "",
  };
}

function buildCareerPostQuery(
  query: CareerPostQuery | PublicCareerPostQuery = {},
): string {
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        searchParams.append(key, String(item));
      });

      return;
    }

    searchParams.append(key, String(value));
  });

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export function getPublicCareerPosts(
  query: PublicCareerPostQuery = {},
): Promise<GetCareerPostsResponse> {
  return apiClient
    .get<GetCareerPostsResponse>(`/careers${buildCareerPostQuery(query)}`)
    .then((response) => ({
      ...response.data,
      data: response.data.data.map(normalizeCareerPost),
    }));
}

export function getPublicCareerPostById(
  id: string,
): Promise<GetCareerPostResponse> {
  return apiClient
    .get<
      Omit<GetCareerPostResponse, "data"> & { data: RawCareerPost }
    >(`/careers/${id}`)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerPost(response.data.data),
    }));
}

export function getCareerPosts(
  query: CareerPostQuery = {},
): Promise<GetCareerPostsResponse> {
  return apiClient
    .get<GetCareerPostsResponse>(
      `/careers/admin/posts${buildCareerPostQuery(query)}`,
    )
    .then((response) => ({
      ...response.data,
      data: response.data.data.map(normalizeCareerPost),
    }));
}

export function createCareerPost(
  input: CreateCareerPostInput,
): Promise<CreateCareerPostResponse> {
  return apiClient
    .post<
      Omit<CreateCareerPostResponse, "data"> & { data: RawCareerPost }
    >("/careers/admin/posts", input)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerPost(response.data.data),
    }));
}

export function getCareerPostById(id: string): Promise<GetCareerPostResponse> {
  return apiClient
    .get<
      Omit<GetCareerPostResponse, "data"> & { data: RawCareerPost }
    >(`/careers/admin/posts/${id}`)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerPost(response.data.data),
    }));
}

export function updateCareerPost(
  id: string,
  input: UpdateCareerPostInput,
): Promise<UpdateCareerPostResponse> {
  return apiClient
    .patch<
      Omit<UpdateCareerPostResponse, "data"> & { data: RawCareerPost }
    >(`/careers/admin/posts/${id}`, input)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerPost(response.data.data),
    }));
}

export function deleteCareerPost(
  id: string,
): Promise<DeleteCareerPostResponse> {
  return apiClient
    .delete<
      Omit<DeleteCareerPostResponse, "data"> & { data: RawCareerPost }
    >(`/careers/admin/posts/${id}`)
    .then((response) => ({
      ...response.data,
      data: normalizeCareerPost(response.data.data),
    }));
}
