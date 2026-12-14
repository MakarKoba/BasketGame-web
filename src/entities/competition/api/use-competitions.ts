import { useInfiniteQuery } from "@tanstack/react-query";

import { getCompetitions } from "@/entities/competition/api/get-competitions";
import type { GetCompetitionsParams } from "@/entities/competition/model/types";

type UseProjectsOptions = {
  enabled?: boolean;
};

const DEFAULT_PAGE_SIZE = 20;

export const COMPETITIONS_QUERY_KEY = "entities/competition/list" as const;

export function useCompetitions(
  params: GetCompetitionsParams = {},
  options?: UseProjectsOptions,
) {
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;

  const queryKey = [
    COMPETITIONS_QUERY_KEY,
    {
      tab: params.tab ?? "all",
      upcomingOnly: !!params.upcomingOnly,
      favourites: !!params.favourites,
      myProject: !!params.myProject,
      status: params.status,
      search: params.search ?? "",
      competitionSort: params.competitionSort ?? "date",
      gender: params.filters?.gender,
      ageGroup: params.filters?.ageGroup,
      level: params.filters?.level,
      region: params.filters?.region,
      city: params.filters?.city,
      sortBy: params.sortBy ?? "published_at",
      formatId: params.formatId,
      specId: params.specId,
      skillsId: params.skillsId,
      duration: params.duration,
    },
  ];

  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) =>
      getCompetitions({
        ...params,
        page: pageParam,
        pageSize,
        loadMore: pageParam > 1,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    enabled: options?.enabled ?? true,
  });
}
