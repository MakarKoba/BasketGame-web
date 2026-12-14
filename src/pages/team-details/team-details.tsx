import { Icon } from "@iconify/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import {
  InviteTeamModal,
  ParticipationActionModal,
  type ParticipationActionTarget,
} from "@/features/participation-modals";
import { useIsAuthed } from "@/shared/lib/auth";
import { ROUTES } from "@/shared/model/routes";
import { Button } from "@/shared/ui/button";
import { PageContainer } from "@/shared/ui/page-container";
import { TeamCard } from "@/widgets/team-card";

import { useTeam } from "./hooks";

export function TeamDetails() {
  const navigate = useNavigate();
  const isAuthed = useIsAuthed();
  const { data: team, isPending, isError, refetch } = useTeam();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [actionTarget, setActionTarget] =
    useState<ParticipationActionTarget | null>(null);

  if (isPending) {
    return (
      <PageContainer className="py-8">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 flex flex-col gap-6 md:flex-row">
          <div className="h-80 w-full animate-pulse rounded-xl bg-muted md:w-[300px]" />
          <div className="h-80 flex-1 animate-pulse rounded-2xl bg-muted" />
        </div>
      </PageContainer>
    );
  }

  if (isError || !team) {
    return (
      <PageContainer className="py-8">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border p-12 text-center">
          <Icon icon="ph:warning-circle" className="size-10 text-destructive" />
          <h1 className="text-xl font-semibold">
            Не удалось загрузить информацию о команде
          </h1>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate(ROUTES.TEAMS)}>
              К списку команд
            </Button>
            <Button onClick={() => refetch()}>Повторить</Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-8">
      <button
        type="button"
        onClick={() => navigate(ROUTES.TEAMS)}
        className="mb-6 inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <Icon icon="ph:arrow-left" className="size-4" />
        <span>Назад к командам</span>
      </button>

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* Левая колонка — карточка команды как в каталоге */}
        <aside className="w-full shrink-0 md:w-[300px]">
          <TeamCard
            teamId={team.teamId}
            name={team.name}
            organizationName={team.organizationShortName}
            coachFullName={team.coachFullName}
            tags={team.tags.map((tag) => tag.name)}
            location={team.location}
            isOwner={team.isCreatedByMe}
            showInviteButton
            onInvite={() => setInviteOpen(true)}
          />
        </aside>

        {/* Правая колонка — подробная информация о команде */}
        <div className="min-w-0 flex-1 space-y-6 rounded-2xl border border-border bg-background p-6 md:p-8">
          <div className="border-b border-border pb-5">
            <h1 className="text-2xl font-bold md:text-3xl">{team.name}</h1>
            <p className="mt-2 text-base text-muted-foreground">
              {team.organizationShortName}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Основная информация</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Организация (школа / клуб)
                </p>
                <p className="text-[15px] font-medium">
                  {team.organizationShortName}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Город и регион</p>
                <p className="text-[15px] font-medium">
                  {team.location || "Не указано"}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Категория</p>
                <p className="text-[15px] font-medium">
                  {team.ageGroupBirthYear
                    ? `${team.gender}, ${team.ageGroupBirthYear} г.р.`
                    : `${team.gender} (без возрастного ограничения)`}
                </p>
              </div>
            </div>
          </div>

          {isAuthed && team.coachFullName && (
            <div className="space-y-2 border-t border-border pt-5">
              <h2 className="text-lg font-semibold">Главный тренер</h2>
              <p className="text-[15px] font-medium">{team.coachFullName}</p>
              {(team.coachPhone || team.coachEmail) && (
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                  {team.coachPhone && <span>Телефон: {team.coachPhone}</span>}
                  {team.coachEmail && <span>E-mail: {team.coachEmail}</span>}
                </div>
              )}
            </div>
          )}

          {isAuthed && team.myInvitations.length > 0 && (
            <div className="space-y-3 border-t border-border pt-5">
              <h2 className="text-lg font-semibold">
                Участие и приглашения в турниры
              </h2>

              <div className="flex flex-col gap-2">
                {team.myInvitations.map((item) => (
                  <div
                    key={item.competitionId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/projects/${item.competitionId}`}
                        className="font-medium underline-offset-4 hover:text-primary hover:underline"
                      >
                        {item.competitionShortTitle || item.competitionTitle}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        (
                        {item.requestStatus === "approve"
                          ? "Участвует"
                          : item.requestStatus === "pending"
                            ? item.direction === "invitation"
                              ? "Приглашение ожидает ответа"
                              : "Заявка на рассмотрении"
                            : "Отклонено"}
                        )
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.canApprove && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setActionTarget({
                              type: "approve_invitation",
                              competitionId: item.competitionId,
                              teamId: team.teamId,
                              competitionTitle:
                                item.competitionShortTitle ||
                                item.competitionTitle,
                              teamName: team.name,
                            })
                          }
                        >
                          Принять
                        </Button>
                      )}
                      {item.canReject && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="text-destructive"
                          onClick={() =>
                            setActionTarget({
                              type: "reject_invitation",
                              competitionId: item.competitionId,
                              teamId: team.teamId,
                              competitionTitle:
                                item.competitionShortTitle ||
                                item.competitionTitle,
                              teamName: team.name,
                            })
                          }
                        >
                          Отклонить
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <InviteTeamModal
        open={inviteOpen}
        teamId={team.teamId}
        teamName={team.name}
        teamGender={team.gender}
        teamBirthYear={team.ageGroupBirthYear}
        onOpenChange={setInviteOpen}
      />

      <ParticipationActionModal
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </PageContainer>
  );
}

export const Component = TeamDetails;
