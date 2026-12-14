import type { ProjectsRelation } from "@/entities/profile/model/types";

export interface CompetitionTag {
  id: string;
  name: string;
}

export interface CompetitionRequestItem {
  teamId: string;
  teamName: string;
  requestStatus: "pending" | "approve" | "reject";
  direction: "application" | "invitation";
  isCreatedByMe: boolean;
  canApprove: boolean;
  canReject: boolean;
  canWithdraw: boolean;
}

export type CompetitionRequestStatus = "pending" | "approve" | "reject" | null;

export interface Competition {
  competitionId: string;
  title: string;
  shortDesc: string;
  gender: string;
  ageGroupBirthYear: number | null;
  status: string;
  tags: CompetitionTag[];
  publishedAt: string;
  endAt: string;
  location: string;
  isFavoriteByMe: boolean;
  isCreatedByMe: boolean;
  participantsCount: number;
  participantsApproved: number;
  pendingParticipants: number;
  requestStatus: CompetitionRequestStatus;
  myApplications: CompetitionRequestItem[];
}

export interface CompetitionsPage {
  items: Competition[];
  total: number;
  hasMore: boolean;
}

export interface CompetitionLikeResponse {
  liked: boolean;
  likesCount: number;
}

export interface CompetitionFavoriteResponse {
  favorited: boolean;
}

export interface Specialization {
  spec_id: string;
  name: string;
}

export interface CompetitionFormat {
  format_id: string;
  name: string;
}

export type CompetitionTab = "all" | "applications" | "my";

export type CompetitionSort =
  | "date"
  | "start_at_asc"
  | "birth_year_asc"
  | "birth_year_desc"
  | "level_asc"
  | "level_desc";

export type CompetitionFilters = {
  gender: string;
  ageGroup: string;
  level: string;
  region: string;
  city: string;
};

export interface GetCompetitionsParams {
  page?: number;
  pageSize?: number;
  sortBy?: "like" | "published_at" | "relevance";
  competitionSort?: CompetitionSort;
  skillsId?: string[];
  formatId?: string[];
  specId?: string[];
  duration?: {
    operator: "less" | "greater" | "between";
    min?: number;
    max?: number;
  };
  search?: string;
  favourites?: boolean;
  myProject?: boolean;
  loadMore?: boolean;
  status?: CompetitionStatus[];
  tab?: CompetitionTab;
  filters?: CompetitionFilters;
  upcomingOnly?: boolean;
}

export interface GetRecommendationsParams {
  page?: number;
  limit?: number;
}

export interface Author {
  user_id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  phone_number?: string;
  last_activity_at?: string | null;
}

export interface Participant {
  team_id: number;
  team_name: string;
}

export interface CompetitionDetails {
  project_id: string;
  title: string;
  short_desc: string;
  full_desc: string;
  location: string;
  status_project: CompetitionStatus;
  published_at: string;
  start_date: string;
  end_date: string;
  participants_count: number;
  participants_approved: number;
  pending_participants?: number;
  request_status: CompetitionRequestStatus;
  is_created_by_me?: boolean;
  is_liked_by_me: boolean;
  is_favorite_by_me: boolean;
  likes_count: number;
  tags: CompetitionTag[];
  specializations: Specialization[];
  project_format: CompetitionFormat[];
  author: Author;
  participants: Participant[];
  my_applications?: CompetitionRequestItem[];
  organization_name?: string;
  organization_full_name?: string;
  sport_hall_name?: string;
  sport_hall_address?: string;
  city_name?: string;
  region_name?: string;
  age_group_birth_year?: number;
  gender?: string;
  level?: string;
  representative_id?: number;
  representative_full_name?: string;
  representative_email?: string;
  representative_phone?: string;
}

export type CompetitionRole = "employer" | "worker";

export interface UserProfile {
  pk: string;
  email: string;
  role: ProjectsRelation;
  projects_relation: ProjectsRelation;
}

export type CompetitionStatus = "public" | "in_progress" | "done" | "archive";

export type InviteCompetition = Pick<
  Competition,
  "competitionId" | "title" | "shortDesc"
>;
