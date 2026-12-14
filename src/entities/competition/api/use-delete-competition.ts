import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { deleteCompetition } from "@/entities/competition/api/delete-competition";
import { COMPETITIONS_QUERY_KEY } from "@/entities/competition/api/use-competitions";

export function useDeleteCompetition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (competitionId: string) => deleteCompetition(competitionId),

    onSuccess: () => {
      toast.success("Проект удалён");
      queryClient.invalidateQueries({ queryKey: [COMPETITIONS_QUERY_KEY] });
    },

    onError: (error) => toast.error(error.message),
  });
}
