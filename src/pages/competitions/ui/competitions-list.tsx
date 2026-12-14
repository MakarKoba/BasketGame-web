import { Icon } from "@iconify/react";
import { useState } from "react";

import {
  useCompetitions,
  type CompetitionFilters,
  type CompetitionRequestItem,
  type CompetitionSort,
  type CompetitionTab,
  type GetCompetitionsParams,
} from "@/entities/competition";
import {
  ApplyCompetitionModal,
  ParticipationActionModal,
  type ParticipationActionTarget,
} from "@/features/participation-modals";
import { formatDate } from "@/shared/lib/format-date";
import { Button } from "@/shared/ui/button";
import { CompetitionCard } from "@/widgets/competition-card";

import { CompetitionsEmpty } from "./competitions-empty";
import { CompetitionsError } from "./competitions-error";
import { CompetitionsGridSkeleton } from "./competitions-grid-skeleton";
import { PAGE_SIZE } from "../lib/constants";

type CompetitionsListProps = {
  search: string;
  tab?: CompetitionTab;
  filters?: CompetitionFilters;
  competitionSort?: CompetitionSort;
  favourites?: boolean;
  myProject?: boolean;
  status?: GetCompetitionsParams["status"];
  emptyTitle?: string;
  emptyDescription?: string;
  isOwner?: boolean;
  showResponseButton?: boolean;
  onEdit?: (competitionId: string) => void;
  onDelete?: (competitionId: string) => void;
};

export function CompetitionsList({
  search,
  tab = "all",
  filters,
  competitionSort = "date",
  emptyTitle = "Турниры не найдены",
  emptyDescription = "Попробуйте изменить поисковый запрос.",
}: CompetitionsListProps) {
  const [applyTarget, setApplyTarget] = useState<{
    competitionId: string;
    title: string;
    gender: string;
    ageGroupBirthYear: number | null;
    myApplications: CompetitionRequestItem[];
  } | null>(null);
  const [actionTarget, setActionTarget] =
    useState<ParticipationActionTarget | null>(null);

  const {
    data,
    isPending,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useCompetitions({
    pageSize: PAGE_SIZE,
    search,
    tab,
    filters,
    competitionSort,
  });

  if (isPending) {
    return <CompetitionsGridSkeleton />;
  }

  if (isError) {
    return <CompetitionsError onRetry={() => refetch()} />;
  }

  const projects = data.pages.flatMap((page) => page.items);

  if (projects.length === 0) {
    return (
      <CompetitionsEmpty title={emptyTitle} description={emptyDescription} />
    );
  }

  const total = data.pages[0]?.total ?? projects.length;
  const remaining = Math.max(total - projects.length, 0);
  const isApplicationsTab = tab === "applications";

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 md:auto-rows-fr md:grid-cols-[repeat(auto-fill,minmax(273px,1fr))] md:gap-x-3.5">
        {projects.flatMap((project) => {
          const activeRequests = project.myApplications.filter(
            (req) =>
              req.requestStatus === "pending" ||
              req.requestStatus === "approve",
          );

          const cardItems =
            isApplicationsTab && activeRequests.length > 0
              ? activeRequests.map((req) => ({
                  key: `${project.competitionId}-${req.teamId}`,
                  requests: [req],
                }))
              : [
                  {
                    key: project.competitionId,
                    requests: [] as CompetitionRequestItem[],
                  },
                ];

          return cardItems.map(({ key, requests }) => (
            <li key={key}>
              <CompetitionCard
                competitionId={project.competitionId}
                title={project.title}
                description={project.shortDesc}
                tags={project.tags.map((tag) => tag.name)}
                startDate={formatDate(project.publishedAt)}
                endDate={formatDate(project.endAt)}
                location={project.location}
                status={project.status}
                isOwner={project.isCreatedByMe}
                isFavoriteByMe={project.isFavoriteByMe}
                showRespondButton={!isApplicationsTab}
                showApplicationControls={isApplicationsTab}
                participantsCount={project.participantsCount}
                participantsApproved={project.participantsApproved}
                pendingParticipants={project.pendingParticipants}
                requestStatus={project.requestStatus}
                myApplications={requests}
                onRespond={(id) =>
                  setApplyTarget({
                    competitionId: id,
                    title: project.title,
                    gender: project.gender,
                    ageGroupBirthYear: project.ageGroupBirthYear,
                    myApplications: project.myApplications,
                  })
                }
                onWithdraw={(competitionId, teamId, teamName) =>
                  setActionTarget({
                    type: "withdraw",
                    competitionId,
                    teamId,
                    competitionTitle: project.title,
                    teamName,
                  })
                }
                onApproveApplication={(competitionId, teamId, teamName) =>
                  setActionTarget({
                    type: "approve_application",
                    competitionId,
                    teamId,
                    competitionTitle: project.title,
                    teamName,
                  })
                }
                onRejectApplication={(competitionId, teamId, teamName) =>
                  setActionTarget({
                    type: "reject_application",
                    competitionId,
                    teamId,
                    competitionTitle: project.title,
                    teamName,
                  })
                }
              />
            </li>
          ));
        })}
      </ul>

      {hasNextPage && (
        <div className="mt-8 flex justify-center">
          <Button
            variant="ghost"
            type="button"
            className="gap-2"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {isFetchingNextPage ? "Загрузка…" : `Загрузить ещё ${remaining}`}
            {!isFetchingNextPage && (
              <Icon icon="ph:caret-down" className="size-5" />
            )}
          </Button>
        </div>
      )}

      <ApplyCompetitionModal
        open={Boolean(applyTarget)}
        competitionId={applyTarget?.competitionId ?? null}
        competitionTitle={applyTarget?.title}
        competitionGender={applyTarget?.gender}
        competitionBirthYear={applyTarget?.ageGroupBirthYear}
        existingApplications={applyTarget?.myApplications}
        onOpenChange={(open) => !open && setApplyTarget(null)}
      />

      <ParticipationActionModal
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </>
  );
}
