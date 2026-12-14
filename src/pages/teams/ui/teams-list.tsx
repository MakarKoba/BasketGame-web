import { Icon } from "@iconify/react";
import { useState } from "react";

import {
  useTeams,
  type TeamFilters,
  type TeamInvitationItem,
  type TeamSort,
  type TeamTab,
} from "@/entities/team";
import {
  InviteTeamModal,
  ParticipationActionModal,
  type ParticipationActionTarget,
} from "@/features/participation-modals";
import { Button } from "@/shared/ui/button";
import { TeamCard } from "@/widgets/team-card";

import { PAGE_SIZE } from "../lib/constants";

type TeamsListProps = {
  search: string;
  tab?: TeamTab;
  filters?: TeamFilters;
  teamSort?: TeamSort;
  emptyTitle?: string;
  emptyDescription?: string;
  onInvite?: (teamId: string) => void;
};

function TeamsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[repeat(auto-fill,minmax(273px,1fr))] md:gap-x-3.5">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="h-64 animate-pulse rounded-lg border border-border bg-muted"
        />
      ))}
    </div>
  );
}

export function TeamsList({
  search,
  tab = "all",
  filters,
  teamSort = "date",
  emptyTitle = "Команды не найдены",
  emptyDescription = "Попробуйте изменить поисковый запрос или фильтры.",
  onInvite,
}: TeamsListProps) {
  const [inviteTarget, setInviteTarget] = useState<{
    teamId: string;
    name: string;
    gender: string;
    ageGroupBirthYear: number | null;
    myInvitations: TeamInvitationItem[];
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
  } = useTeams({
    pageSize: PAGE_SIZE,
    search,
    tab,
    filters,
    teamSort,
  });

  if (isPending) {
    return <TeamsGridSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border p-10 text-center">
        <Icon icon="ph:warning-circle" className="size-10 text-destructive" />
        <p className="text-[16px] font-semibold">
          Не удалось загрузить список команд
        </p>
        <Button type="button" variant="outline" onClick={() => refetch()}>
          Повторить попытку
        </Button>
      </div>
    );
  }

  const teams = data.pages.flatMap((page) => page.items);

  if (teams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border p-12 text-center">
        <h3 className="text-[18px] font-semibold">{emptyTitle}</h3>
        <p className="max-w-md text-sm text-muted-foreground">
          {emptyDescription}
        </p>
      </div>
    );
  }

  const total = data.pages[0]?.total ?? teams.length;
  const remaining = Math.max(total - teams.length, 0);

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 md:auto-rows-fr md:grid-cols-[repeat(auto-fill,minmax(273px,1fr))] md:gap-x-3.5">
        {teams.flatMap((team) => {
          const activeInvitations = team.myInvitations.filter(
            (inv) =>
              inv.direction === "invitation" &&
              (inv.requestStatus === "pending" ||
                inv.requestStatus === "approve"),
          );

          const cardItems =
            tab === "invites"
              ? activeInvitations.map((inv) => ({
                  key: `${team.teamId}-${inv.competitionId}`,
                  invitation: {
                    competitionId: inv.competitionId,
                    competitionTitle:
                      inv.competitionShortTitle || inv.competitionTitle,
                    requestStatus: inv.requestStatus,
                    direction: inv.direction,
                    canApprove: inv.canApprove,
                    canReject: inv.canReject,
                  },
                }))
              : [
                  {
                    key: team.teamId,
                    invitation: null,
                  },
                ];

          return cardItems.map(({ key, invitation }) => (
            <li key={key}>
              <TeamCard
                teamId={team.teamId}
                name={team.name}
                organizationName={team.organizationShortName}
                coachFullName={team.coachFullName}
                tags={team.tags.map((tag) => tag.name)}
                location={team.location}
                isOwner={team.isCreatedByMe}
                showInviteButton={tab !== "invites"}
                activeInvitation={invitation}
                onInvite={(id) => {
                  if (onInvite) {
                    onInvite(id);
                  } else {
                    setInviteTarget({
                      teamId: id,
                      name: team.name,
                      gender: team.gender,
                      ageGroupBirthYear: team.ageGroupBirthYear,
                      myInvitations: team.myInvitations,
                    });
                  }
                }}
                onApproveInvitation={(competitionId, teamId) =>
                  setActionTarget({
                    type: "approve_invitation",
                    competitionId,
                    teamId,
                    competitionTitle: invitation?.competitionTitle,
                    teamName: team.name,
                  })
                }
                onRejectInvitation={(competitionId, teamId) =>
                  setActionTarget({
                    type: "reject_invitation",
                    competitionId,
                    teamId,
                    competitionTitle: invitation?.competitionTitle,
                    teamName: team.name,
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

      <InviteTeamModal
        open={Boolean(inviteTarget)}
        teamId={inviteTarget?.teamId ?? null}
        teamName={inviteTarget?.name}
        teamGender={inviteTarget?.gender}
        teamBirthYear={inviteTarget?.ageGroupBirthYear}
        existingInvitations={inviteTarget?.myInvitations}
        onOpenChange={(open) => !open && setInviteTarget(null)}
      />

      <ParticipationActionModal
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </>
  );
}
