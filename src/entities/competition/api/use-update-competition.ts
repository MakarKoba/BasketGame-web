import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  updateCompetition,
  type UpdateProjectDto,
} from "@/entities/competition/api/update-competition";
import { COMPETITION_DETAIL_QUERY_KEY } from "@/entities/competition/api/use-competition";
import { COMPETITIONS_QUERY_KEY } from "@/entities/competition/api/use-competitions";

interface UpdateProjectVars {
  competitionId: string;
  dto: UpdateProjectDto;
}

export function useUpdateCompetition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ competitionId, dto }: UpdateProjectVars) =>
      updateCompetition(competitionId, dto),

    onSuccess: (_data, { competitionId }) => {
      toast.success("Проект сохранён");
      queryClient.invalidateQueries({ queryKey: [COMPETITIONS_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [COMPETITION_DETAIL_QUERY_KEY, competitionId],
      });
    },

    onError: (error) => toast.error(error.message),
  });
}
