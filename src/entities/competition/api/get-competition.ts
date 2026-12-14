import { apiClient } from "@/shared/api";
import type { CompetitionDetails } from "@/entities/competition/model/types";

export async function getProject(competitionId: string): Promise<CompetitionDetails> {
  const { data } = await apiClient.get<CompetitionDetails>(
    `/projects/${competitionId}/`,
  );
  return data;
}
