import { apiClient } from "@/shared/api";
import type { CompetitionFavoriteResponse } from "@/entities/competition/model/types";

interface ProjectFavoriteResponseDto {
  favorited: boolean;
}

export async function favoriteCompetition(
  competitionId: string,
): Promise<CompetitionFavoriteResponse> {
  const { data } = await apiClient.post<ProjectFavoriteResponseDto>(
    `/projects/${competitionId}/favorite/`,
  );

  return {
    favorited: data.favorited,
  };
}
