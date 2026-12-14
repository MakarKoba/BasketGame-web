export { useCompetitions, COMPETITIONS_QUERY_KEY } from "./api/use-competitions";
export { useCompetition } from "./api/use-competition";
export { useCreateCompetition } from "./api/use-create-competition";
export { useUpdateCompetition } from "./api/use-update-competition";
export { useDeleteCompetition } from "./api/use-delete-competition";
export { useRecommendations } from "./api/use-recommendations";
export { useLikeCompetition } from "./api/use-like-competition";
export { useFavoriteCompetition } from "./api/use-favorite-competition";
export { useInviteUser } from "./api/use-invite-user";
export { useMyApprovedCompetitions } from "./api/use-my-competitions";

export type { CreateProjectDto, CompetitionStatus } from "./api/create-competition";
export type { UpdateProjectDto } from "./api/update-competition";

export * from "./model/types";

