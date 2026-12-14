import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { likeCompetition } from "@/entities/competition/api/like-competition";
import { COMPETITIONS_QUERY_KEY } from "@/entities/competition/api/use-competitions";
import type {
  CompetitionDetails,
  CompetitionsPage,
} from "@/entities/competition/model/types";

const COMPETITION_DETAILS_QUERY_KEY = ("competition-details") as const;

type CompetitionsListData = CompetitionsPage | InfiniteData<CompetitionsPage>;

interface LikeMutationVars {
  competitionId: string;

  liked: boolean;
}

function patchListLiked(competitionId: string, liked: boolean) {
  return (data: CompetitionsListData | undefined): CompetitionsListData | undefined => {
    if (!data) {
      return data;
    }

    const patchPage = (page: CompetitionsPage): CompetitionsPage => ({
      ...page,
      items: page.items.map((item) =>
        item.competitionId === competitionId ? { ...item, isLikedByMe: liked } : item,
      ),
    });

    if ("pages" in data) {
      return { ...data, pages: data.pages.map(patchPage) };
    }
    return patchPage(data);
  };
}

function patchDetailLiked(
  competitionId: string,
  liked: boolean,
  likesCount?: number,
) {
  return (detail: CompetitionDetails | undefined): CompetitionDetails | undefined => {
    if (!detail || detail.project_id !== competitionId) {
      return detail;
    }
    return {
      ...detail,
      is_liked_by_me: liked,
      likes_count:
        likesCount ?? Math.max(0, detail.likes_count + (liked ? 1 : -1)),
    };
  };
}

export function useLikeCompetition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ competitionId }: LikeMutationVars) => likeCompetition(competitionId),

    onMutate: async ({ competitionId, liked }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: [COMPETITIONS_QUERY_KEY] }),
        queryClient.cancelQueries({ queryKey: [COMPETITION_DETAILS_QUERY_KEY] }),
      ]);

      const prevLists = queryClient.getQueriesData<CompetitionsListData>({
        queryKey: [COMPETITIONS_QUERY_KEY],
      });
      const prevDetails = queryClient.getQueriesData<CompetitionDetails>({
        queryKey: [COMPETITION_DETAILS_QUERY_KEY],
      });

      queryClient.setQueriesData<CompetitionsListData>(
        { queryKey: [COMPETITIONS_QUERY_KEY] },
        patchListLiked(competitionId, liked),
      );
      queryClient.setQueriesData<CompetitionDetails>(
        { queryKey: [COMPETITION_DETAILS_QUERY_KEY] },
        patchDetailLiked(competitionId, liked),
      );

      return { prevLists, prevDetails };
    },

    onError: (_error, _vars, context) => {
      context?.prevLists.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
      context?.prevDetails.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
      toast.error("Не удалось обновить избранное. Попробуйте ещё раз.");
    },

    onSuccess: (data, { competitionId }) => {
      queryClient.setQueriesData<CompetitionsListData>(
        { queryKey: [COMPETITIONS_QUERY_KEY] },
        patchListLiked(competitionId, data.liked),
      );
      queryClient.setQueriesData<CompetitionDetails>(
        { queryKey: [COMPETITION_DETAILS_QUERY_KEY] },
        patchDetailLiked(competitionId, data.liked, data.likesCount),
      );
    },
  });
}
