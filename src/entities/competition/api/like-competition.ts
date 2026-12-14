import { apiClient } from "@/shared/api";
import type { CompetitionLikeResponse } from "@/entities/competition/model/types";

interface ProjectLikeResponseDto {
  liked: boolean;
  likes_count: number;
}

export async function likeCompetition(
  competitionId: string,
): Promise<CompetitionLikeResponse> {
  const { data } = await apiClient.post<ProjectLikeResponseDto>(
    `/projects/${competitionId}/like/`,
  );

  return {
    liked: data.liked,
    likesCount: data.likes_count,
  };
}
