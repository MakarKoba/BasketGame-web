import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  COMPETITIONS_QUERY_KEY,
  type CompetitionRequestItem,
} from "@/entities/competition";
import { TEAMS_QUERY_KEY, useTeams } from "@/entities/team";
import { apiClient } from "@/shared/api";
import { isTeamCompatibleWithCompetition } from "@/shared/lib/participation-compatibility";
import { Button } from "@/shared/ui/button";
import {
  Modal,
  ModalBody,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/shared/ui/modal/modal";

type ApplyCompetitionModalProps = {
  open: boolean;
  competitionId: string | null;
  competitionTitle?: string;
  competitionGender?: string;
  competitionBirthYear?: number | null;
  existingApplications?: CompetitionRequestItem[];
  onOpenChange: (open: boolean) => void;
};

export function ApplyCompetitionModal({
  open,
  competitionId,
  competitionTitle,
  competitionGender,
  competitionBirthYear,
  existingApplications = [],
  onOpenChange,
}: ApplyCompetitionModalProps) {
  const queryClient = useQueryClient();
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const myTeamsQuery = useTeams({
    tab: "my",
    pageSize: 100,
  });

  const allMyTeams = useMemo(
    () => myTeamsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [myTeamsQuery.data],
  );

  const activeTeamIds = useMemo(
    () =>
      new Set(
        existingApplications
          .filter(
            (req) =>
              req.requestStatus === "pending" ||
              req.requestStatus === "approve",
          )
          .map((req) => req.teamId),
      ),
    [existingApplications],
  );

  const compatibleTeams = useMemo(() => {
    return allMyTeams.filter((team) => {
      if (activeTeamIds.has(team.teamId)) {
        return false;
      }

      if (!competitionGender) {
        return true;
      }

      return isTeamCompatibleWithCompetition({
        competitionGender,
        competitionBirthYear,
        teamGender: team.gender,
        teamBirthYear: team.ageGroupBirthYear,
      });
    });
  }, [activeTeamIds, allMyTeams, competitionBirthYear, competitionGender]);

  useEffect(() => {
    if (!open) {
      setSelectedTeamId("");
      setErrorMessage(null);
      return;
    }

    if (compatibleTeams.length === 1 && !selectedTeamId) {
      setSelectedTeamId(compatibleTeams[0].teamId);
    }
  }, [compatibleTeams, open, selectedTeamId]);

  const applyMutation = useMutation({
    mutationFn: async () => {
      if (!competitionId || !selectedTeamId) {
        return;
      }
      await apiClient.post("/applications/", {
        competition_id: Number(competitionId),
        team_id: Number(selectedTeamId),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [COMPETITIONS_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: [TEAMS_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: ["competition"] }),
        queryClient.invalidateQueries({ queryKey: ["team"] }),
      ]);
      onOpenChange(false);
    },
    onError: (error: unknown) => {
      const detail =
        (error as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "Не удалось подать заявку на турнир";
      setErrorMessage(detail);
    },
  });

  return (
    <Modal open={open} onOpenChange={onOpenChange} className="max-w-lg p-6">
      <ModalHeader>
        <ModalTitle>Подача заявки на турнир</ModalTitle>
        <ModalDescription>
          {competitionTitle
            ? `Выберите команду для участия в турнире «${competitionTitle}»`
            : "Выберите команду для подачи заявки на турнир"}
        </ModalDescription>
      </ModalHeader>

      <ModalBody className="flex flex-col gap-4">
        {myTeamsQuery.isPending ? (
          <div className="flex justify-center py-6">
            <Icon
              icon="ph:spinner"
              className="size-7 animate-spin text-muted-foreground"
            />
          </div>
        ) : allMyTeams.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
            У вас пока нет созданных команд. Сначала создайте команду в разделе
            «Команды», чтобы подать заявку на участие в турнире.
          </div>
        ) : compatibleTeams.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
            Все подходящие по полу и возрасту команды уже заявлены на этот
            турнир или подходящих команд пока нет.
          </div>
        ) : (
          <label className="flex flex-col gap-2">
            <span className="text-[15px] font-medium">Ваша команда</span>
            <select
              className="h-11 rounded-lg border border-input bg-background px-3 text-[15px]"
              value={selectedTeamId}
              onChange={(event) => {
                setSelectedTeamId(event.target.value);
                setErrorMessage(null);
              }}
            >
              <option value="">Выберите команду</option>
              {compatibleTeams.map((team) => (
                <option key={team.teamId} value={team.teamId}>
                  {team.name} ({team.gender}
                  {team.ageGroupBirthYear
                    ? `, ${team.ageGroupBirthYear} г.р.`
                    : ""}
                  )
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed text-foreground">
          <div className="mb-1 flex items-center gap-2 font-semibold">
            <Icon
              icon="ph:warning-circle"
              className="size-5 shrink-0 text-amber-600"
            />
            <span>Важная информация</span>
          </div>
          Подача заявки через сайт не является официальной регистрацией на
          турнир — после отправки необходимо связаться с организатором турнира.
          Нажимая кнопку «Подтвердить заявку», вы подтверждаете, что
          ознакомлены с этой информацией.
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}
      </ModalBody>

      <ModalFooter className="justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={applyMutation.isPending}
          onClick={() => onOpenChange(false)}
        >
          Отмена
        </Button>
        <Button
          type="button"
          disabled={!selectedTeamId || applyMutation.isPending}
          onClick={() => applyMutation.mutate()}
        >
          {applyMutation.isPending ? "Отправка..." : "Подтвердить заявку"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
