export type CareerApplyStatus =
  | "pending"
  | "reviewed"
  | "shortlisted"
  | "rejected";

export interface CareerApply {
  id: string;
  jobId: string;
  jobTitle?: string;
  fullName: string;
  email: string;
  phone: string;
  bio?: string;
  resume: string;
  status: CareerApplyStatus;
  appliedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CareerApplyQuery {
  page?: number;
  limit?: number;
  jobId?: string;
  jobCategory?: string;
  status?: CareerApplyStatus;
  email?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: "appliedAt" | "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
}

export interface UpdateCareerApplyInput {
  fullName?: string;
  email?: string;
  phone?: string;
  bio?: string;
  resume?: string;
  status?: CareerApplyStatus;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetCareerAppliesResponse {
  success: boolean;
  data: CareerApply[];
  pagination: Pagination;
}

export interface GetCareerApplyResponse {
  success: boolean;
  data: CareerApply;
}

export interface UpdateCareerApplyResponse {
  success: boolean;
  data: CareerApply;
}

export interface DeleteCareerApplyResponse {
  success: boolean;
  data: {
    deleted: boolean;
  };
}
