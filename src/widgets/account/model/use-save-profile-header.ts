import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { PROFILE_QUERY_KEY } from "@/entities/profile";
import {
  updateCurrentUserProfile,
  type ProfileUpdateRequest,
} from "@/shared/api/profile";

interface SaveProfileHeaderVars {
  profile: ProfileUpdateRequest;
  avatarFile: File | null;
  removeAvatar: boolean;
}

export function useSaveProfileHeader() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ profile }: SaveProfileHeaderVars) =>
      updateCurrentUserProfile(profile),

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [PROFILE_QUERY_KEY] });
    },
    onError: (error) => toast.error(error.message),
  });
}
