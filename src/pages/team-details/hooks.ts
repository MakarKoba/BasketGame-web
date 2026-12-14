import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { fetchTeam } from "./api";

export const useTeam = () => {
  const { id } = useParams<{ id: string }>();

  return useQuery({
    queryKey: ["team", id],
    queryFn: () => fetchTeam(id!),
    enabled: Boolean(id),
  });
};
