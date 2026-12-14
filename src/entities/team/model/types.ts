export interface TeamTag {
  id: string;
  name: string;
}

export interface TeamInvitationItem {
  competitionId: string;
  competitionTitle: string;
  competitionShortTitle: string;
  requestStatus: "pending" | "approve" | "reject";
  direction: "invitation" | "application";
  isCreatedByMe: boolean;
  canApprove: boolean;
  canReject: boolean;
}

export interface Team {
  teamId: string;
  name: string;
  gender: string;
  ageGroupId: number | null;
  ageGroupBirthYear: number | null;
  coachId: number | null;
  coachFullName: string | null;
  coachEmail: string | null;
  coachPhone: string | null;
  organizationId: number;
  organizationShortName: string;
  location: string;
  cityName: string;
  regionName: string;
  isCreatedByMe: boolean;
  tags: TeamTag[];
  myInvitations: TeamInvitationItem[];
}

export interface TeamsPage {
  items: Team[];
  total: number;
  hasMore: boolean;
}

export type TeamTab = "all" | "invites" | "my";

export type TeamSort = "date" | "birth_year_asc" | "birth_year_desc";

export type TeamFilters = {
  gender: string;
  ageGroup: string;
  region: string;
  city: string;
};

export interface GetTeamsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  tab?: TeamTab;
  filters?: TeamFilters;
  teamSort?: TeamSort;
}
