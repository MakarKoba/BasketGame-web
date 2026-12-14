import type { Team, TeamInvitationItem } from "@/entities/team/model/types";

export interface TeamInvitationDto {
  competition_id: number;
  competition_title: string;
  competition_short_title: string;
  request_status: "pending" | "approve" | "reject";
  direction: "invitation" | "application";
  is_created_by_me: boolean;
  can_approve: boolean;
  can_reject: boolean;
}

export interface TeamDto {
  id: number;
  name: string;
  gender: string;
  age_group_id: number | null;
  age_group_birth_year: number | null;
  coach_id: number | null;
  coach_full_name: string | null;
  coach_email: string | null;
  coach_phone: string | null;
  organization_id: number;
  organization_short_name: string;
  city_id: number;
  city_name: string;
  region_id: number;
  region_name: string;
  creator_id: string;
  is_created_by_me: boolean;
  my_invitations?: TeamInvitationDto[];
  created_at: string;
  updated_at: string;
}

function compactTags(values: Array<string | null | undefined>): string[] {
  return values
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));
}

function mapInvitationItem(dto: TeamInvitationDto): TeamInvitationItem {
  return {
    competitionId: String(dto.competition_id),
    competitionTitle: dto.competition_title,
    competitionShortTitle: dto.competition_short_title,
    requestStatus: dto.request_status,
    direction: dto.direction,
    isCreatedByMe: dto.is_created_by_me,
    canApprove: dto.can_approve,
    canReject: dto.can_reject,
  };
}

export function mapTeam(dto: TeamDto): Team {
  const ageTag = dto.age_group_birth_year
    ? `${dto.age_group_birth_year} г.р.`
    : null;

  return {
    teamId: String(dto.id),
    name: dto.name,
    gender: dto.gender,
    ageGroupId: dto.age_group_id,
    ageGroupBirthYear: dto.age_group_birth_year,
    coachId: dto.coach_id,
    coachFullName: dto.coach_full_name,
    coachEmail: dto.coach_email,
    coachPhone: dto.coach_phone,
    organizationId: dto.organization_id,
    organizationShortName: dto.organization_short_name,
    location: [dto.city_name, dto.region_name].filter(Boolean).join(", "),
    cityName: dto.city_name,
    regionName: dto.region_name,
    isCreatedByMe: dto.is_created_by_me,
    tags: compactTags([dto.gender, ageTag]).map((tag) => ({
      id: tag,
      name: tag,
    })),
    myInvitations: (dto.my_invitations ?? []).map(mapInvitationItem),
  };
}
