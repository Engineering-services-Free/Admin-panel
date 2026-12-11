export interface DashboardRecord {
  id: string;
  createdAt: string;
}

export interface DashboardServiceRecord extends DashboardRecord {
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
}

export interface DashboardProjectRecord extends DashboardRecord {
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  year: number;
}

export interface DashboardClientRecord extends DashboardRecord {
  name: string;
  industry: string;
}

export interface DashboardBlogRecord extends DashboardRecord {
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
}

export type DashboardPeriod = "today" | "7d" | "30d" | "90d";

export interface DashboardStatusCount {
  status: string;
  count: number;
}

export interface DashboardActivity {
  id: string;
  module: string;
  title: string;
  description?: string;
  href: string;
  timestamp: string;
  status?: string;
  action: "Added" | "Updated";
}

export interface DashboardActivityTrend {
  bucket: string;
  label: string;
  services: number;
  projects: number;
  clients: number;
  blogs: number;
  documents: number;
  careerPosts: number;
  applications: number;
  sitePages: number;
}

export interface DashboardPeriodComparison {
  current: number;
  previous: number;
}

export type DashboardMetricKey =
  | "services"
  | "projects"
  | "clients"
  | "blogs"
  | "documents"
  | "aboutPages"
  | "founderProfiles"
  | "landingPages"
  | "contactProfiles"
  | "careerPosts"
  | "careerCategories"
  | "applications";

export interface DashboardData {
  counts: {
    services: number;
    projects: number;
    clients: number;
    blogs: number;
    documents: number;
    aboutPages: number;
    founderProfiles: number;
    landingPages: number;
    contactProfiles: number;
    careerPosts: number;
    careerCategories: number;
    applications: number;
    unreadNotifications: number;
  };
  statusCounts: {
    services: DashboardStatusCount[];
    projects: DashboardStatusCount[];
    blogs: DashboardStatusCount[];
  };
  recent: {
    services: DashboardServiceRecord[];
    projects: DashboardProjectRecord[];
    clients: DashboardClientRecord[];
    blogs: DashboardBlogRecord[];
  };
  career: DashboardCareerData;
  activity: DashboardActivity[];
  activityTrends: DashboardActivityTrend[];
  period: DashboardPeriod;
  periodComparisons: Record<DashboardMetricKey, DashboardPeriodComparison>;
  lastUpdated: string;
}

export type CareerPostStatus = "published" | "draft" | "closed";
export type CareerApplicationStatus =
  | "pending"
  | "reviewed"
  | "shortlisted"
  | "rejected";

export interface DashboardCareerOverview {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  closedPosts: number;
  activePublishedPosts: number;
  totalApplications: number;
  newApplications: number;
  reviewedApplications: number;
  shortlisted: number;
  rejected: number;
}

export interface DashboardRecentCareerApplication {
  id: string;
  applicantName: string;
  email: string;
  jobTitle: string;
  status: CareerApplicationStatus;
  appliedAt: string;
}

export interface DashboardRecentCareerPost {
  id: string;
  jobTitle: string;
  status: CareerPostStatus;
  postedAt: string;
  updatedAt: string;
  applicationCount: number;
}

export interface DashboardApplicationsPerJob {
  jobId: string;
  jobTitle: string;
  applicationCount: number;
}

export interface DashboardApplicationTrend {
  month: string;
  applications: number;
}

export interface DashboardCareerData {
  overview: DashboardCareerOverview;
  postStatusCounts: Array<{
    status: CareerPostStatus;
    count: number;
  }>;
  recentApplications: DashboardRecentCareerApplication[];
  recentCareerPosts: DashboardRecentCareerPost[];
  applicationsPerJob: DashboardApplicationsPerJob[];
  applicationTrends: DashboardApplicationTrend[];
}

export interface GetDashboardResponse {
  success: true;
  message: string;
  data: DashboardData;
}
