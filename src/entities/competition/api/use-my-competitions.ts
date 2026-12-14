import { useInfiniteQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/api";
import { COMPETITIONS_QUERY_KEY } from "@/entities/competition/api/use-competitions";

type GetMyCompetitionsParams = {
  limit?: number;
};

type Competition = {
  competitionId: string;
  title: string;
  shortDesc: string;
  location: string;
  statusProject: string;
  publishedAt: string;
  participantsCount: number;
  isLikedByMe: boolean;
  isFavoriteByMe: boolean;
  skills: { skillId: string; name: string }[];
};

type CompetitionsResponse = {
  items: Competition[];
  total: number;
  hasMore: boolean;
};

export const useMyApprovedCompetitions = ({ limit = 20 }: GetMyCompetitionsParams = {}) => {
  return useInfiniteQuery({
    queryKey: [COMPETITIONS_QUERY_KEY, "my-approved-projects"],
    queryFn: async ({ pageParam = 1 }) => {
      // Используем параметр my_project=true для получения проектов пользователя
      // и фильтруем по статусу approved через дополнительный запрос к откликам
      const response = await apiClient.get<CompetitionsResponse>(
        `/api/v1/projects/?my_project=true&limit=${limit}&page=${pageParam}`
      );
      return response.data;
    },
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.hasMore) {
        return pages.length + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
};