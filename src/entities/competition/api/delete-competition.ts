import { apiClient } from "@/shared/api";

export async function deleteCompetition(competitionId: string): Promise<void> {
  await apiClient.delete(`/projects/${competitionId}/`);
}
