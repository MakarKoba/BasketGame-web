import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createCompetition,
  type CreateProjectDto,
} from "@/entities/competition/api/create-competition";
import { COMPETITIONS_QUERY_KEY } from "@/entities/competition/api/use-competitions";

export function useCreateCompetition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateProjectDto) => createCompetition(dto),

    onSuccess: () => {
      toast.success("Проект создан");
      queryClient.invalidateQueries({ queryKey: [COMPETITIONS_QUERY_KEY] });
    },

    onError: (error) => toast.error(error.message),
  });
}
