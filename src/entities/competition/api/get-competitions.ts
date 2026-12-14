import { apiClient } from "@/shared/api";
import type {
  Competition,
  CompetitionSort,
  CompetitionsPage,
  GetCompetitionsParams,
} from "@/entities/competition/model/types";
import {
  mapCompetition,
  type CompetitionsResponseDto,
} from "@/entities/competition/api/competition-mapper";

function matchesTab(
  item: Competition,
  tab: GetCompetitionsParams["tab"],
): boolean {
  if (!tab || tab === "all") {
    return item.status === "public" || item.status === "in_progress";
  }

  if (tab === "applications") {
    return item.myApplications.some(
      (req) =>
        req.requestStatus === "pending" || req.requestStatus === "approve",
    );
  }

  if (tab === "my") {
    return item.isCreatedByMe;
  }

  return true;
}

function mapSortParams(sort?: CompetitionSort): {
  sort_start_at?: "asc" | "desc";
  sort_birth_year?: "asc" | "desc";
  sort_level?: "asc" | "desc";
} {
  switch (sort) {
    case "start_at_asc":
      return { sort_start_at: "asc" };
    case "birth_year_asc":
      return { sort_birth_year: "asc" };
    case "birth_year_desc":
      return { sort_birth_year: "desc" };
    case "level_asc":
      return { sort_level: "asc" };
    case "level_desc":
      return { sort_level: "desc" };
    default:
      return {};
  }
}

export async function getCompetitions(
  params: GetCompetitionsParams = {},
): Promise<CompetitionsPage> {
  const { search, tab, filters, competitionSort, upcomingOnly } = params;
  const sortParams = mapSortParams(competitionSort);
  const parsedAgeGroup = filters?.ageGroup
    ? Number(filters.ageGroup)
    : undefined;

  const { data } = await apiClient.get<CompetitionsResponseDto>(
    "/competition/",
    {
      params: {
        q: search?.trim() || undefined,
        gender: filters?.gender || undefined,
        age_group:
          parsedAgeGroup && Number.isFinite(parsedAgeGroup)
            ? parsedAgeGroup
            : undefined,
        level: filters?.level || undefined,
        region: filters?.region || undefined,
        city: filters?.city || undefined,
        upcoming_only: upcomingOnly || undefined,
        ...sortParams,
      },
    },
  );

  const items = data.competition_list
    .map(mapCompetition)
    .filter((item) => matchesTab(item, tab));

  return {
    items,
    total: items.length,
    hasMore: false,
  };
}
