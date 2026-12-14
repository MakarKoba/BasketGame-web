import { useInfiniteQuery } from "@tanstack/react-query";

import { getTeams } from "@/entities/team/api/get-teams";
import type { GetTeamsParams } from "@/entities/team/model/types";

export const TEAMS_QUERY_KEY = "teams";

export function useTeams(params: GetTeamsParams = {}) {
  const { pageSize = 20, search, tab, filters, teamSort } = params;

  return useInfiniteQuery({
    queryKey: [TEAMS_QUERY_KEY, { pageSize, search, tab, filters, teamSort }],
    queryFn: ({ pageParam }) =>
      getTeams({
        page: pageParam,
        pageSize,
        search,
        tab,
        filters,
        teamSort,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
  });
}
