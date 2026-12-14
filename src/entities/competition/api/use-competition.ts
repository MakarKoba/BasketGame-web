import { useQuery } from "@tanstack/react-query";

import { getProject } from "@/entities/competition/api/get-competition";

export const COMPETITION_DETAIL_QUERY_KEY = ("entities/competition/detail") as const;

export function useCompetition(competitionId?: string) {
  return useQuery({
    queryKey: [COMPETITION_DETAIL_QUERY_KEY, competitionId],
    queryFn: () => getProject(competitionId!),
    enabled: Boolean(competitionId),
  });
}
