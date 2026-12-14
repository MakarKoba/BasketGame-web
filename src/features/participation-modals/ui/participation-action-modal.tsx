import { useState } from "react";
import { Icon } from "@iconify/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { COMPETITIONS_QUERY_KEY } from "@/entities/competition";
import { TEAMS_QUERY_KEY } from "@/entities/team";
import { apiClient } from "@/shared/api";
import { Button } from "@/shared/ui/button";
import {
  Modal,
  ModalBody,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/shared/ui/modal/modal";

export type ParticipationActionType =
  | "withdraw"
  | "approve_application"
  | "reject_application"
  | "approve_invitation"
  | "reject_invitation";

export type ParticipationActionTarget = {
  type: ParticipationActionType;
  competitionId: string;
  teamId: string;
  competitionTitle?: string;
  teamName?: string;
};

type ParticipationActionModalProps = {
  target: ParticipationActionTarget | null;
  onClose: () => void;
};

const ACTION_CONFIG: Record<
  ParticipationActionType,
  {
    title: string;
    warning: string;
    confirmLabel: string;
    status: "approve" | "reject";
    destructive: boolean;
  }
> = {
  withdraw: {
    title: "Отзыв заявки на турнир",
    warning:
      "При отмене заявки повторная подача заявки от этой команды на данный турнир будет невозможна.",
    confirmLabel: "Отозвать заявку",
    status: "reject",
    destructive: true,
  },
  approve_application: {
    title: "Принятие заявки команды",
    warning:
      "Принятие заявки на сайте не является официальной регистрацией — рекомендуем связаться с представителем команды для уточнения организационных деталей.",
    confirmLabel: "Принять заявку",
    status: "approve",
    destructive: false,
  },
  reject_application: {
    title: "Отклонение заявки команды",
    warning:
      "При отклонении заявки повторная заявка или приглашение для этой команды на данный турнир будут невозможны.",
    confirmLabel: "Отклонить заявку",
    status: "reject",
    destructive: true,
  },
  approve_invitation: {
    title: "Принятие приглашения на турнир",
    warning:
      "Принятие приглашения на сайте не является официальной регистрацией — рекомендуем связаться с организатором турнира для подтверждения участия.",
    confirmLabel: "Принять приглашение",
    status: "approve",
    destructive: false,
  },
  reject_invitation: {
    title: "Отклонение приглашения на турнир",
    warning:
      "При отклонении приглашения повторная заявка или приглашение для этой команды на данный турнир будут невозможны.",
    confirmLabel: "Отклонить приглашение",
    status: "reject",
    destructive: true,
  },
};

export function ParticipationActionModal({
  target,
  onClose,
}: ParticipationActionModalProps) {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const config = target ? ACTION_CONFIG[target.type] : null;

  const mutation = useMutation({
    mutationFn: async () => {
      if (!target || !config) {
        return;
      }
      await apiClient.patch(
        `/applications/${target.competitionId}/${target.teamId}`,
        {
          request_status: config.status,
        },
      );
    },
    onSuccess: async () => {
      setErrorMessage(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [COMPETITIONS_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: [TEAMS_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: ["competition"] }),
        queryClient.invalidateQueries({ queryKey: ["team"] }),
      ]);
      onClose();
    },
    onError: (error: unknown) => {
      const detail =
        (error as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "Не удалось выполнить действие";
      setErrorMessage(detail);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setErrorMessage(null);
      onClose();
    }
  };

  return (
    <Modal
      open={Boolean(target)}
      onOpenChange={handleOpenChange}
      className="max-w-lg p-6"
    >
      {target && config && (
        <>
          <ModalHeader>
            <ModalTitle>{config.title}</ModalTitle>
            <ModalDescription>
              {target.teamName && target.competitionTitle
                ? `Команда «${target.teamName}» — турнир «${target.competitionTitle}»`
                : target.teamName
                  ? `Команда «${target.teamName}»`
                  : target.competitionTitle
                    ? `Турнир «${target.competitionTitle}»`
                    : "Подтвердите действие"}
            </ModalDescription>
          </ModalHeader>

          <ModalBody className="flex flex-col gap-4">
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed text-foreground">
              <div className="mb-1 flex items-center gap-2 font-semibold">
                <Icon
                  icon="ph:warning-circle"
                  className="size-5 shrink-0 text-amber-600"
                />
                <span>Внимание</span>
              </div>
              {config.warning}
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
              disabled={mutation.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              variant={config.destructive ? "destructive" : "default"}
              disabled={mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? "Выполнение..." : config.confirmLabel}
            </Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}
