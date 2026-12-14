import { apiClient } from "@/shared/api";

export async function inviteUser(
  competitionId: string,
  userId: string,
): Promise<void> {
  await apiClient.post(`/projects/${competitionId}/invite/${userId}/`);
}
