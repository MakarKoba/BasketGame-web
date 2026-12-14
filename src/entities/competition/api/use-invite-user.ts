import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { inviteUser } from "@/entities/competition/api/invite-user";

interface InviteMutationVars {
  competitionId: string;
  userId: string;
}

export function useInviteUser() {
  return useMutation({
    mutationFn: ({ competitionId, userId }: InviteMutationVars) =>
      inviteUser(competitionId, userId),
    onSuccess: () => toast.success("Приглашение отправлено"),
    onError: () => toast.error("Не удалось отправить приглашение"),
  });
}
