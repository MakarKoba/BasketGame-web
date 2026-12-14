import {
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { favoriteCompetition } from "@/entities/competition/api/favorite-competition";
import { COMPETITIONS_QUERY_KEY } from "@/entities/competition/api/use-competitions";
import { RECOMMENDATIONS_QUERY_KEY } from "@/entities/competition/api/use-recommendations";
import type {
  GetCompetitionsParams,
  CompetitionsPage,
} from "@/entities/competition/model/types";

type CompetitionsListData = CompetitionsPage | InfiniteData<CompetitionsPage>;

interface FavoriteMutationVars {
  competitionId: string;
  favorited: boolean;
}

function isFavouritesListKey(queryKey: QueryKey): boolean {
  const params = queryKey[1];
  return (
    typeof params === "object" &&
    params !== null &&
    (params as GetCompetitionsParams).favourites === true
  );
}

function patchPages(patchPage: (page: CompetitionsPage) => CompetitionsPage) {
  return (data: CompetitionsListData | undefined): CompetitionsListData | undefined => {
    if (!data) {
      return data;
    }
    if ("pages" in data) {
      return { ...data, pages: data.pages.map(patchPage) };
    }
    return patchPage(data);
  };
}

function setFavorited(competitionId: string, favorited: boolean) {
  return patchPages((page) => ({
    ...page,
    items: page.items.map((item) =>
      item.competitionId === competitionId
        ? { ...item, isFavoriteByMe: favorited }
        : item,
    ),
  }));
}

function removeProject(competitionId: string) {
  return patchPages((page) => {
    const items = page.items.filter((item) => item.competitionId !== competitionId);
    if (items.length === page.items.length) {
      return page;
    }
    return { ...page, items, total: Math.max(0, page.total - 1) };
  });
}

export function useFavoriteCompetition() {
  const queryClient = useQueryClient();

  const applyFavorited = (competitionId: string, favorited: boolean) => {
    for (const rootKey of [COMPETITIONS_QUERY_KEY, RECOMMENDATIONS_QUERY_KEY]) {
      queryClient
        .getQueriesData<CompetitionsListData>({ queryKey: [rootKey] })
        .forEach(([queryKey]) => {
          const patch =
            !favorited && isFavouritesListKey(queryKey)
              ? removeProject(competitionId)
              : setFavorited(competitionId, favorited);
          queryClient.setQueryData<CompetitionsListData>(queryKey, patch);
        });
    }
  };

  return useMutation({
    mutationFn: ({ competitionId }: FavoriteMutationVars) =>
      favoriteCompetition(competitionId),

    onMutate: async ({ competitionId, favorited }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: [COMPETITIONS_QUERY_KEY] }),
        queryClient.cancelQueries({ queryKey: [RECOMMENDATIONS_QUERY_KEY] }),
      ]);

      const prevLists = [
        ...queryClient.getQueriesData<CompetitionsListData>({
          queryKey: [COMPETITIONS_QUERY_KEY],
        }),
        ...queryClient.getQueriesData<CompetitionsListData>({
          queryKey: [RECOMMENDATIONS_QUERY_KEY],
        }),
      ];

      applyFavorited(competitionId, favorited);

      return { prevLists };
    },

    onError: (error, _vars, context) => {
      context?.prevLists.forEach(([queryKey, data]) =>
        queryClient.setQueryData(queryKey, data),
      );
      toast.error(error.message);
    },

    onSuccess: (data, { competitionId, favorited }) => {
      if (data.favorited !== favorited) {
        applyFavorited(competitionId, data.favorited);
      }
      queryClient.invalidateQueries({
        queryKey: [COMPETITIONS_QUERY_KEY],
        predicate: (query) => isFavouritesListKey(query.queryKey),
      });
    },
  });
}
