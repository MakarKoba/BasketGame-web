import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { COMPETITIONS_QUERY_KEY, useCompetitions } from "@/entities/competition";
import {
  TEAMS_QUERY_KEY,
  type TeamInvitationItem,
} from "@/entities/team";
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

type InviteTeamModalProps = {
  open: boolean;
  teamId: string | null;
  teamName?: string;
  teamGender?: string;
  teamBirthYear?: number | null;
  existingInvitations?: TeamInvitationItem[];
  onOpenChange: (open: boolean) => void;
};

export function InviteTeamModal({
  open,
  teamId,
  teamName,
  teamGender,
  teamBirthYear,
  existingInvitations = [],
  onOpenChange,
}: InviteTeamModalProps) {
  const queryClient = useQueryClient();
  const [selectedCompetitionId, setSelectedCompetitionId] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const myCompetitionsQuery = useCompetitions({
    tab: "my",
    upcomingOnly: true,
    pageSize: 100,
  });

  const activeCompetitionIds = useMemo(
    () =>
      new Set(
        existingInvitations
          .filter(
            (inv) =>
              inv.requestStatus === "pending" ||
              inv.requestStatus === "approve",
          )
          .map((inv) => inv.competitionId),
      ),
    [existingInvitations],
  );

  const eligibleCompetitions = useMemo(() => {
    const items =
      myCompetitionsQuery.data?.pages.flatMap((page) => page.items) ?? [];
    return items.filter((comp) => {
      if (activeCompetitionIds.has(comp.competitionId)) {
        return false;
      }

      const hasSlots =
        comp.status.toLowerCase() === "public" &&
        comp.participantsApproved < comp.participantsCount &&
        comp.pendingParticipants <
          comp.participantsCount - comp.participantsApproved;

      if (!hasSlots) {
        return false;
      }

      if (!teamGender) {
        return true;
      }

      return isTeamCompatibleWithCompetition({
        competitionGender: comp.gender,
        competitionBirthYear: comp.ageGroupBirthYear,
        teamGender,
        teamBirthYear,
      });
    });
  }, [
    activeCompetitionIds,
    myCompetitionsQuery.data,
    teamBirthYear,
    teamGender,
  ]);

  useEffect(() => {
    if (!open) {
      setSelectedCompetitionId("");
      setErrorMessage(null);
      return;
    }

    if (eligibleCompetitions.length === 1 && !selectedCompetitionId) {
      setSelectedCompetitionId(eligibleCompetitions[0].competitionId);
    }
  }, [eligibleCompetitions, open, selectedCompetitionId]);

  const inviteMutation = useMutation({
    mutationFn: async () => {
      if (!teamId || !selectedCompetitionId) {
        return;
      }
      await apiClient.post("/applications/", {
        competition_id: Number(selectedCompetitionId),
        team_id: Number(teamId),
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
          ?.detail ?? "Не удалось отправить приглашение команде";
      setErrorMessage(detail);
    },
  });

  return (
    <Modal open={open} onOpenChange={onOpenChange} className="max-w-lg p-6">
      <ModalHeader>
        <ModalTitle>Приглашение команды на турнир</ModalTitle>
        <ModalDescription>
          {teamName
            ? `Выберите ваш турнир, чтобы пригласить команду «${teamName}»`
            : "Выберите ваш турнир для отправки приглашения команде"}
        </ModalDescription>
      </ModalHeader>

      <ModalBody className="flex flex-col gap-4">
        {myCompetitionsQuery.isPending ? (
          <div className="flex justify-center py-6">
            <Icon
              icon="ph:spinner"
              className="size-7 animate-spin text-muted-foreground"
            />
          </div>
        ) : eligibleCompetitions.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
            У вас нет предстоящих опубликованных турниров со свободными местами,
            подходящих для этой команды по полу и возрастной группе.
          </div>
        ) : (
          <label className="flex flex-col gap-2">
            <span className="text-[15px] font-medium">Ваш турнир</span>
            <select
              className="h-11 rounded-lg border border-input bg-background px-3 text-[15px]"
              value={selectedCompetitionId}
              onChange={(event) => {
                setSelectedCompetitionId(event.target.value);
                setErrorMessage(null);
              }}
            >
              <option value="">Выберите турнир</option>
              {eligibleCompetitions.map((comp) => (
                <option key={comp.competitionId} value={comp.competitionId}>
                  {comp.title} ({comp.location})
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
          Отправка приглашения через сайт не является официальной регистрацией —
          после отправки необходимо связаться с представителем команды.
          Нажимая кнопку «Подтвердить приглашение», вы подтверждаете, что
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
          disabled={inviteMutation.isPending}
          onClick={() => onOpenChange(false)}
        >
          Отмена
        </Button>
        <Button
          type="button"
          disabled={!selectedCompetitionId || inviteMutation.isPending}
          onClick={() => inviteMutation.mutate()}
        >
          {inviteMutation.isPending ? "Отправка..." : "Подтвердить приглашение"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
