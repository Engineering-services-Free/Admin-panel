export type JobType = "FullTime" | "PartTime" | "Contract";

export type CareerPostStatus = "draft" | "published" | "closed";

export interface CareerPost {
  id: string;
  jobTitle: string;
  jobCategory: string;
  shortDescription: string;
  jobType: JobType;
  status: CareerPostStatus;
  detailDescription: string;
  location?: string;
  experience?: string;
  salary?: string;
  applicationDeadline?: string;
  requirements: string[];
  responsibilities: string[];
  postedAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCareerPostInput {
  jobTitle: string;
  jobCategory: string;
  shortDescription: string;
  jobType: JobType;
  detailDescription: string;
  status?: CareerPostStatus;
  location?: string;
  experience?: string;
  salary?: string;
  applicationDeadline?: string;
  requirements?: string[];
  responsibilities?: string[];
  postedAt?: string;
}

export interface UpdateCareerPostInput {
  jobTitle?: string;
  jobCategory?: string;
  shortDescription?: string;
  jobType?: JobType;
  detailDescription?: string;
  status?: CareerPostStatus;
  location?: string;
  experience?: string;
  salary?: string;
  applicationDeadline?: string;
  requirements?: string[];
  responsibilities?: string[];
  postedAt?: string;
}

export interface CareerPostQuery {
  page?: number;
  limit?: number;
  jobCategory?: string | string[];
  jobType?: JobType | JobType[];
  status?: CareerPostStatus;
  isActive?: boolean;
  search?: string;
  location?: string;
  experience?: string;
  startDate?: string;
  endDate?: string;
  deadlineStartDate?: string;
  deadlineEndDate?: string;
  sortBy?: "postedAt" | "createdAt" | "updatedAt" | "jobTitle";
  sortOrder?: "asc" | "desc";
}

export interface PublicCareerPostQuery {
  page?: number;
  limit?: number;
  jobCategory?: string | string[];
  jobType?: JobType | JobType[];
  search?: string;
  location?: string;
  experience?: string;
  startDate?: string;
  endDate?: string;
  deadlineStartDate?: string;
  deadlineEndDate?: string;
  sortBy?: "postedAt" | "createdAt" | "updatedAt" | "jobTitle";
  sortOrder?: "asc" | "desc";
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetCareerPostsResponse {
  success: boolean;
  data: CareerPost[];
  pagination: Pagination;
}

export interface GetCareerPostResponse {
  success: boolean;
  data: CareerPost;
}

export interface CreateCareerPostResponse {
  success: boolean;
  data: CareerPost;
}

export interface UpdateCareerPostResponse {
  success: boolean;
  data: CareerPost;
}

export interface DeleteCareerPostResponse {
  success: boolean;
  data: CareerPost;
}
