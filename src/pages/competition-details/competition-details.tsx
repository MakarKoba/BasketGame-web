import { Icon } from "@iconify/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import {
  ApplyCompetitionModal,
  ParticipationActionModal,
  type ParticipationActionTarget,
} from "@/features/participation-modals";
import { useIsAuthed } from "@/shared/lib/auth";
import { formatDate } from "@/shared/lib/format-date";
import { ROUTES } from "@/shared/model/routes";
import { Button } from "@/shared/ui/button";
import { PageContainer } from "@/shared/ui/page-container";
import { CompetitionCard } from "@/widgets/competition-card";

import { useCompetition } from "./hooks";

export function CompetitionDetails() {
  const navigate = useNavigate();
  const isAuthed = useIsAuthed();
  const { data: competition, isPending, isError, refetch } = useCompetition();

  const [applyOpen, setApplyOpen] = useState(false);
  const [actionTarget, setActionTarget] =
    useState<ParticipationActionTarget | null>(null);

  if (isPending) {
    return (
      <PageContainer className="py-8">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 flex flex-col gap-6 md:flex-row">
          <div className="h-96 w-full animate-pulse rounded-xl bg-muted md:w-[300px]" />
          <div className="h-96 flex-1 animate-pulse rounded-2xl bg-muted" />
        </div>
      </PageContainer>
    );
  }

  if (isError || !competition) {
    return (
      <PageContainer className="py-8">
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border p-12 text-center">
          <Icon icon="ph:warning-circle" className="size-10 text-destructive" />
          <h1 className="text-xl font-semibold">
            Не удалось загрузить информацию о турнире
          </h1>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate(ROUTES.PROJECTS)}>
              К списку турниров
            </Button>
            <Button onClick={() => refetch()}>Повторить</Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  const myApplications = competition.my_applications ?? [];
  const locationText = [competition.city_name, competition.region_name]
    .filter(Boolean)
    .join(", ");

  return (
    <PageContainer className="py-8">
      <button
        type="button"
        onClick={() => navigate(ROUTES.PROJECTS)}
        className="mb-6 inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <Icon icon="ph:arrow-left" className="size-4" />
        <span>Назад к турнирам</span>
      </button>

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* Левая колонка — карточка турнира как в каталоге */}
        <aside className="w-full shrink-0 md:w-[300px]">
          <div className="pointer-events-auto">
            <CompetitionCard
              competitionId={competition.project_id}
              title={competition.title}
              description={
                competition.organization_name || competition.short_desc
              }
              tags={competition.tags.map((tag) => tag.name)}
              startDate={formatDate(competition.start_date)}
              endDate={formatDate(competition.end_date)}
              location={locationText || competition.location}
              status={competition.status_project}
              isOwner={competition.is_created_by_me}
              isFavoriteByMe={competition.is_favorite_by_me}
              showRespondButton
              participantsCount={competition.participants_count}
              participantsApproved={competition.participants_approved}
              pendingParticipants={competition.pending_participants ?? 0}
              requestStatus={competition.request_status}
              myApplications={myApplications}
              onRespond={() => setApplyOpen(true)}
              onWithdraw={(competitionId, teamId, teamName) =>
                setActionTarget({
                  type: "withdraw",
                  competitionId,
                  teamId,
                  competitionTitle: competition.title,
                  teamName,
                })
              }
            />
          </div>
        </aside>
        {/* Правая колонка — подробная информация о турнире */}
        <div className="min-w-0 flex-1 space-y-6 rounded-2xl border border-border bg-background p-6 md:p-8">
          <div className="border-b border-border pb-5">
            <h1 className="text-2xl font-bold md:text-3xl">
              {competition.short_desc || competition.title}
            </h1>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Основная информация</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Организатор</p>
                <p className="text-[15px] font-medium">
                  {competition.organization_full_name ||
                    competition.organization_name}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Сроки проведения
                </p>
                <p className="text-[15px] font-medium">
                  {formatDate(competition.start_date)} —{" "}
                  {formatDate(competition.end_date)}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Место проведения</p>
                <p className="text-[15px] font-medium">
                  {competition.sport_hall_name}
                </p>
                {(locationText || competition.sport_hall_address) && (
                  <p className="text-sm text-muted-foreground">
                    {[locationText, competition.sport_hall_address]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Участники и квота
                </p>
                <p className="text-[15px] font-medium">
                  {competition.participants_approved} из{" "}
                  {competition.participants_count} команд
                </p>
              </div>

              {(competition.gender || competition.age_group_birth_year) && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Пол и возрастная группа
                  </p>
                  <p className="text-[15px] font-medium">
                    {[
                      competition.gender,
                      competition.age_group_birth_year
                        ? `${competition.age_group_birth_year} г.р.`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              )}

              {competition.level && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Уровень турнира
                  </p>
                  <p className="text-[15px] font-medium">{competition.level}</p>
                </div>
              )}
            </div>
          </div>

          {isAuthed && competition.representative_full_name && (
            <div className="space-y-2 border-t border-border pt-5">
              <h2 className="text-lg font-semibold">Представитель турнира</h2>
              <p className="text-[15px] font-medium">
                {competition.representative_full_name}
              </p>
              {(competition.representative_phone ||
                competition.representative_email) && (
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                  {competition.representative_phone && (
                    <span>Телефон: {competition.representative_phone}</span>
                  )}
                  {competition.representative_email && (
                    <span>E-mail: {competition.representative_email}</span>
                  )}
                </div>
              )}
            </div>
          )}

          {competition.full_desc && (
            <div className="space-y-2 border-t border-border pt-5">
              <h2 className="text-lg font-semibold">
                Дополнительная информация
              </h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">
                {competition.full_desc}
              </p>
            </div>
          )}
          {isAuthed && myApplications.length > 0 && (
            <div className="space-y-3 border-t border-border pt-5">
              <h2 className="text-lg font-semibold">
                Заявки и приглашения по турниру
              </h2>
              <div className="flex flex-col gap-2">
                {myApplications.map((req) => (
                  <div
                    key={req.teamId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/teams/${req.teamId}`}
                        className="font-medium underline-offset-4 hover:text-primary hover:underline"
                      >
                        {req.teamName}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        (
                        {req.requestStatus === "approve"
                          ? "Принята"
                          : req.requestStatus === "pending"
                            ? req.direction === "invitation"
                              ? "Приглашение ожидает ответа"
                              : "На рассмотрении"
                            : "Отклонена"}
                        )
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {req.canApprove && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setActionTarget({
                              type:
                                req.direction === "invitation"
                                  ? "approve_invitation"
                                  : "approve_application",
                              competitionId: competition.project_id,
                              teamId: req.teamId,
                              competitionTitle: competition.title,
                              teamName: req.teamName,
                            })
                          }
                        >
                          Принять
                        </Button>
                      )}
                      {req.canReject && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="text-destructive"
                          onClick={() =>
                            setActionTarget({
                              type:
                                req.direction === "invitation"
                                  ? "reject_invitation"
                                  : "reject_application",
                              competitionId: competition.project_id,
                              teamId: req.teamId,
                              competitionTitle: competition.title,
                              teamName: req.teamName,
                            })
                          }
                        >
                          Отклонить
                        </Button>
                      )}
                      {req.canWithdraw && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="text-destructive"
                          onClick={() =>
                            setActionTarget({
                              type: "withdraw",
                              competitionId: competition.project_id,
                              teamId: req.teamId,
                              competitionTitle: competition.title,
                              teamName: req.teamName,
                            })
                          }
                        >
                          Отозвать
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 border-t border-border pt-5">
            <h2 className="text-lg font-semibold">Подтверждённые команды</h2>
            {competition.participants.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Пока нет подтверждённых команд-участников.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {competition.participants.map((team) => (
                  <Link
                    key={team.team_id}
                    to={`/teams/${team.team_id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-sm font-medium transition-colors hover:border-primary hover:bg-primary/5"
                  >
                    <span>{team.team_name}</span>
                    <Icon icon="ph:arrow-up-right" className="size-4" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ApplyCompetitionModal
        open={applyOpen}
        competitionId={competition.project_id}
        competitionTitle={competition.title}
        competitionGender={competition.gender}
        competitionBirthYear={competition.age_group_birth_year ?? null}
        onOpenChange={setApplyOpen}
      />

      <ParticipationActionModal
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </PageContainer>
  );
}

export const Component = CompetitionDetails;
