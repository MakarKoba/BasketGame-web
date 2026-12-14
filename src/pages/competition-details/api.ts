import { apiClient } from "@/shared/api";
import type {
  CompetitionDetails,
  CompetitionRequestItem,
  CompetitionRequestStatus,
  CompetitionStatus,
} from "@/entities/competition/model/types";

type CompetitionParticipantDto = {
  team_id: number;
  team_name: string;
};

type CompetitionRequestItemDto = {
  team_id: number;
  team_name: string;
  request_status: "pending" | "approve" | "reject";
  direction: "application" | "invitation";
  is_created_by_me: boolean;
  can_approve: boolean;
  can_reject: boolean;
  can_withdraw: boolean;
};

type CompetitionDetailsDto = {
  id: number;
  title: string;
  short_title: string;
  gender: string;
  age_group_id: number | null;
  age_group_birth_year: number | null;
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
  representative_id: number | null;
  representative_full_name: string | null;
  representative_email: string | null;
  representative_phone: string | null;
  sport_hall_id: number;
  sport_hall_name: string;
  sport_hall_address: string;
  city_name: string;
  region_name: string;
  document_id: number | null;
  status: CompetitionStatus;
  approved_participants: CompetitionParticipantDto[];
  my_applications?: CompetitionRequestItemDto[];
};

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

function mapCompetitionDetails(dto: CompetitionDetailsDto): CompetitionDetails {
  const ageTag = dto.age_group_birth_year
    ? `${dto.age_group_birth_year} г.р.`
    : "";

  return {
    project_id: String(dto.id),
    title: dto.short_title || dto.title,
    short_desc: dto.title,
    full_desc: dto.additional_information || "",
    location: dto.sport_hall_name,
    status_project: dto.status,
    published_at: dto.start_at,
    start_date: dto.start_at,
    end_date: dto.end_at,
    participants_count: dto.teams_count,
    participants_approved: dto.participants,
    pending_participants: dto.pending_participants ?? 0,
    request_status: dto.request_status,
    is_created_by_me: dto.is_created_by_me,
    is_liked_by_me: false,
    is_favorite_by_me: false,
    likes_count: 0,
    tags: [dto.gender, ageTag, dto.level]
      .filter(Boolean)
      .map((tag) => ({
        id: tag,
        name: tag,
      })),
    specializations: [],
    project_format: [],
    author: {
      user_id: "",
      full_name: dto.representative_full_name || dto.organization_short_name,
      email: dto.representative_email ?? undefined,
      phone_number: dto.representative_phone ?? undefined,
      avatar_url: undefined,
      last_activity_at: null,
    },
    participants: dto.approved_participants,
    my_applications: (dto.my_applications ?? []).map(mapRequestItem),
    organization_name: dto.organization_short_name,
    organization_full_name: dto.organization_full_name,
    representative_id: dto.representative_id ?? undefined,
    representative_full_name: dto.representative_full_name ?? undefined,
    representative_email: dto.representative_email ?? undefined,
    representative_phone: dto.representative_phone ?? undefined,
    sport_hall_name: dto.sport_hall_name,
    sport_hall_address: dto.sport_hall_address,
    city_name: dto.city_name,
    region_name: dto.region_name,
    age_group_birth_year: dto.age_group_birth_year ?? undefined,
    gender: dto.gender,
    level: dto.level,
  };
}

export const fetchCompetition = async (
  competitionId: string,
): Promise<CompetitionDetails> => {
  const { data } = await apiClient.get<CompetitionDetailsDto>(
    `/competition/${competitionId}`,
  );

  return mapCompetitionDetails(data);
};
