import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import type { ApiError } from "@/shared/api/api-error";
import { fetchCompetition } from "./api";
import type { CompetitionDetails } from "@/entities/competition/model/types";

export const useCompetition = () => {
  const { id } = useParams<{ id: string }>();

  return useQuery<CompetitionDetails, ApiError>({
    queryKey: ["competition-details", id],
    queryFn: () => fetchCompetition(id!),
    enabled: !!id,
  });
};
