export interface CareerCategory {
  id: string;
  jobcategory: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCareerCategoryInput {
  jobcategory: string;
}

export interface UpdateCareerCategoryInput {
  jobcategory?: string;
}

export interface CareerCategoryQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "jobcategory" | "createdAt";
  sortOrder?: "asc" | "desc";
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetCareerCategoriesResponse {
  success: boolean;
  data: CareerCategory[];
  pagination: Pagination;
}

export interface GetCareerCategoryResponse {
  success: boolean;
  data: CareerCategory;
}

export interface CreateCareerCategoryResponse {
  success: boolean;
  data: CareerCategory;
}

export interface UpdateCareerCategoryResponse {
  success: boolean;
  data: CareerCategory;
}

export interface DeleteCareerCategoryResponse {
  success: boolean;
  data: CareerCategory;
}
