import type {
  CompetitionRequestItem,
  CompetitionRequestStatus,
  Competition,
  CompetitionStatus,
} from "@/entities/competition/model/types";

export interface CompetitionParticipantDto {
  team_id: number;
  team_name: string;
}

export interface CompetitionRequestItemDto {
  team_id: number;
  team_name: string;
  request_status: "pending" | "approve" | "reject";
  direction: "application" | "invitation";
  is_created_by_me: boolean;
  can_approve: boolean;
  can_reject: boolean;
  can_withdraw: boolean;
}

export interface CompetitionDto {
  id: number;
  title: string;
  short_title: string;
  gender: string;
  age_group_id: number;
  age_group_birth_year: number;
  level: string;
  start_at: string;
  end_at: string;
  additional_information: string | null;
  teams_count: number;
  participants: number;
  pending_participants?: number;
  request_status: CompetitionRequestStatus;
  is_created_by_me: boolean;
  organization_id: number;
  organization_short_name: string;
  organization_full_name: string;
  sport_hall_id: number;
  sport_hall_name: string;
  sport_hall_address: string;
  city_name: string;
  region_name: string;
  document_id: number | null;
  status: CompetitionStatus;
  approved_participants: CompetitionParticipantDto[];
  my_applications?: CompetitionRequestItemDto[];
}

export interface CompetitionsResponseDto {
  competition_list: CompetitionDto[];
}

function compactTags(values: Array<string | null | undefined>): string[] {
  return values
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));
}

function mapRequestItem(dto: CompetitionRequestItemDto): CompetitionRequestItem {
  return {
    teamId: String(dto.team_id),
    teamName: dto.team_name,
    requestStatus: dto.request_status,
    direction: dto.direction,
    isCreatedByMe: dto.is_created_by_me,
    canApprove: dto.can_approve,
    canReject: dto.can_reject,
    canWithdraw: dto.can_withdraw,
  };
}

export function mapCompetition(dto: CompetitionDto): Competition {
  const ageTag = dto.age_group_birth_year
    ? `${dto.age_group_birth_year} г.р.`
    : null;

  return {
    competitionId: String(dto.id),
    title: dto.short_title || dto.title,
    shortDesc: dto.organization_short_name,
    gender: dto.gender,
    ageGroupBirthYear: dto.age_group_birth_year ?? null,
    location: [dto.city_name, dto.region_name].filter(Boolean).join(", "),
    status: dto.status,
    publishedAt: dto.start_at,
    endAt: dto.end_at,
    participantsCount: dto.teams_count,
    participantsApproved: dto.participants,
    pendingParticipants: dto.pending_participants ?? 0,
    requestStatus: dto.request_status,
    isCreatedByMe: dto.is_created_by_me,
    isFavoriteByMe: false,
    myApplications: (dto.my_applications ?? []).map(mapRequestItem),
    tags: compactTags([dto.gender, ageTag, dto.level]).map((tag) => ({
      id: tag,
      name: tag,
    })),
  };
}
