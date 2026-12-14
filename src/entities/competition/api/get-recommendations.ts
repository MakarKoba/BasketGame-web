import { apiClient } from "@/shared/api";
import type {
  GetRecommendationsParams,
  CompetitionsPage,
} from "@/entities/competition/model/types";
import {
  mapCompetition,
  type CompetitionsResponseDto,
} from "@/entities/competition/api/competition-mapper";

export async function getRecommendations(
  params: GetRecommendationsParams = {},
): Promise<CompetitionsPage> {
  const { page = 1, limit = 20 } = params;

  const { data } = await apiClient.get<CompetitionsResponseDto>(
    "/projects/recommendations/",
    { params: { page, limit } },
  );

  return {
    items: data.items.map(mapCompetition),
    total: data.total,
    hasMore: data.has_more,
  };
}
