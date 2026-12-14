import type { GetCompetitionsParams } from "@/entities/competition";

export function useCompetitionStatus(tab: string, isEmployer: boolean): GetCompetitionsParams["status"] {
  if (tab === "my-projects" && isEmployer) {
    return ["draft", "published", "recruiting_closed"];
  }

  if (tab === "favorites") {
    return ["published", "recruiting_closed"];
  }

  return ["published"];
}
