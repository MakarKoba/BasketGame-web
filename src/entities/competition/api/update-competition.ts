import { apiClient } from "@/shared/api";
import type { CreateProjectDto, CompetitionStatus } from "./create-competition";

export type UpdateProjectDto = Partial<CreateProjectDto> & {
  status_project?: CompetitionStatus;
};

export async function updateCompetition(
  id: string,
  data: UpdateProjectDto,
): Promise<unknown> {
  const { data: res } = await apiClient.patch(`/projects/${id}/`, data);
  return res;
}
