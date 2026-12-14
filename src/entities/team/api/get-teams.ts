import { apiClient } from "@/shared/api";
import type {
  GetTeamsParams,
  Team,
  TeamSort,
  TeamsPage,
} from "@/entities/team/model/types";
import { mapTeam, type TeamDto } from "@/entities/team/api/team-mapper";

function matchesTab(item: Team, tab: GetTeamsParams["tab"]): boolean {
  if (!tab || tab === "all") {
    return true;
  }

  if (tab === "invites") {
    return item.myInvitations.some(
      (inv) =>
        inv.direction === "invitation" &&
        (inv.requestStatus === "pending" || inv.requestStatus === "approve"),
    );
  }

  if (tab === "my") {
    return item.isCreatedByMe;
  }

  return true;
}

function mapSortParams(sort?: TeamSort): {
  sort_age_group?: "asc" | "desc";
} {
  if (sort === "birth_year_asc") {
    return { sort_age_group: "asc" };
  }

  if (sort === "birth_year_desc") {
    return { sort_age_group: "desc" };
  }

  return {};
}

export async function getTeams(
  params: GetTeamsParams = {},
): Promise<TeamsPage> {
  const { search, tab, filters, teamSort } = params;
  const sortParams = mapSortParams(teamSort);
  const parsedAgeGroup = filters?.ageGroup
    ? Number(filters.ageGroup)
    : undefined;

  const { data } = await apiClient.get<TeamDto[]>("/teams/", {
    params: {
      q: search?.trim() || undefined,
      gender: filters?.gender || undefined,
      age_group:
        parsedAgeGroup && Number.isFinite(parsedAgeGroup)
          ? parsedAgeGroup
          : undefined,
      region: filters?.region || undefined,
      city: filters?.city || undefined,
      ...sortParams,
    },
  });

  const items = data.map(mapTeam).filter((item) => matchesTab(item, tab));

  return {
    items,
    total: items.length,
    hasMore: false,
  };
}
