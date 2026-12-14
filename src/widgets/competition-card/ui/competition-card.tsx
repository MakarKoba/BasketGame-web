import { Icon } from "@iconify/react";
import { useCallback } from "react";
import { Link, useNavigate } from "react-router";

import type {
  CompetitionRequestItem,
  CompetitionRequestStatus,
} from "@/entities/competition/model/types";
import { useIsAuthed } from "@/shared/lib/auth";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Tag } from "@/shared/ui/tag";

export type CompetitionCardProps = {
  competitionId: string;
  title: string;
  description: string;
  tags: string[];
  startDate: string;
  endDate: string;
  location: string;
  participantsCount?: number;
  participantsApproved?: number;
  pendingParticipants?: number;
  status?: string;
  requestStatus?: CompetitionRequestStatus;
  myApplications?: CompetitionRequestItem[];
  showApplicationControls?: boolean;
  isFavoriteByMe: boolean;
  isEmployer?: boolean;
  isOwner?: boolean;
  showRespondButton?: boolean;
  onFavorite?: (competitionId: string) => void;
  onRespond?: (competitionId: string) => void;
  onWithdraw?: (
    competitionId: string,
    teamId: string,
    teamName: string,
  ) => void;
  onApproveApplication?: (
    competitionId: string,
    teamId: string,
    teamName: string,
  ) => void;
  onRejectApplication?: (
    competitionId: string,
    teamId: string,
    teamName: string,
  ) => void;
  onEdit?: (competitionId: string) => void;
  onDelete?: (competitionId: string) => void;
};

export function CompetitionCard({
  competitionId,
  title,
  description,
  tags,
  startDate,
  endDate,
  location,
  participantsCount,
  participantsApproved,
  pendingParticipants = 0,
  status,
  myApplications = [],
  showApplicationControls = false,
  isFavoriteByMe,
  isOwner,
  showRespondButton = true,
  onFavorite,
  onRespond,
  onWithdraw,
  onApproveApplication,
  onRejectApplication,
  onEdit,
  onDelete,
}: CompetitionCardProps) {
  const isAuthed = useIsAuthed();
  const navigate = useNavigate();

  const activeRequest = showApplicationControls
    ? (myApplications.find(
        (item) =>
          item.requestStatus === "pending" || item.requestStatus === "approve",
      ) ?? null)
    : null;

  const isPublicStatus = !status || status.toLowerCase() === "public";
  const hasFreeSlots =
    participantsCount === undefined ||
    participantsApproved === undefined ||
    (participantsApproved < participantsCount &&
      pendingParticipants < participantsCount - participantsApproved);

  const canApply = isAuthed && isPublicStatus && hasFreeSlots;

  const handleFavorite = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      onFavorite?.(competitionId);
    },
    [onFavorite, competitionId],
  );

  const handleRespond = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      onRespond?.(competitionId);
    },
    [onRespond, competitionId],
  );

  const handleWithdraw = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeRequest) {
        onWithdraw?.(
          competitionId,
          activeRequest.teamId,
          activeRequest.teamName,
        );
      }
    },
    [activeRequest, competitionId, onWithdraw],
  );

  const handleApprove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeRequest) {
        onApproveApplication?.(
          competitionId,
          activeRequest.teamId,
          activeRequest.teamName,
        );
      }
    },
    [activeRequest, competitionId, onApproveApplication],
  );

  const handleReject = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeRequest) {
        onRejectApplication?.(
          competitionId,
          activeRequest.teamId,
          activeRequest.teamName,
        );
      }
    },
    [activeRequest, competitionId, onRejectApplication],
  );

  const handleEdit = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      onEdit?.(competitionId);
    },
    [onEdit, competitionId],
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      onDelete?.(competitionId);
    },
    [onDelete, competitionId],
  );

  const hasParticipants =
    participantsApproved !== undefined && participantsCount !== undefined;
  const hasTopActions = Boolean(
    (isOwner && (onEdit || onDelete)) || (!isOwner && onFavorite),
  );
  const isRespondDisabled = !isAuthed || !canApply;
  const renderBottomAction = () => {
    if (
      showApplicationControls &&
      activeRequest &&
      activeRequest.requestStatus === "pending" &&
      (activeRequest.canApprove || activeRequest.canReject)
    ) {
      return (
        <div className="grid grid-cols-2 gap-2">
          {activeRequest.canApprove && (
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-xl border-primary text-[14px] font-semibold text-foreground hover:bg-primary/5"
              onClick={handleApprove}
            >
              Принять
            </Button>
          )}
          {activeRequest.canReject && (
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-xl border-border text-[14px] font-semibold text-foreground hover:border-primary hover:bg-primary/5"
              onClick={handleReject}
            >
              Отклонить
            </Button>
          )}
        </div>
      );
    }

    if (showApplicationControls && activeRequest?.canWithdraw) {
      return (
        <Button
          className="flex h-10 w-full items-center justify-center gap-1 rounded-xl border border-primary text-[15px] font-semibold text-foreground hover:bg-primary/5"
          onClick={handleWithdraw}
          variant="ghost"
          type="button"
        >
          <Icon icon="ph:x-circle" className="text-xl text-primary" />
          <span>Отозвать заявку</span>
        </Button>
      );
    }

    if (
      showApplicationControls &&
      activeRequest?.requestStatus === "approve"
    ) {
      return (
        <div className="flex h-10 w-full items-center justify-center rounded-xl border border-border bg-muted/40 px-3 text-[14px] font-medium text-muted-foreground select-none">
          Заявка принята
        </div>
      );
    }

    if (!showRespondButton) {
      return null;
    }

    return (
      <Button
        className={cn(
          "flex h-10 w-full items-center justify-center gap-1 rounded-xl border text-[16px] font-semibold",
          isRespondDisabled
            ? "border-(--color-light-gray-200) bg-muted text-muted-foreground"
            : "border-primary text-foreground hover:bg-primary/5",
        )}
        onClick={handleRespond}
        variant="ghost"
        type="button"
        disabled={isRespondDisabled}
      >
        <Icon icon="ph:chats-teardrop-light" className="text-xl" />
        <span>
          {!isPublicStatus
            ? "Турнир завершён"
            : !hasFreeSlots
              ? "Мест нет"
              : "Заявиться"}
        </span>
      </Button>
    );
  };

  return (
    <Link
      to={`/projects/${competitionId}`}
      className={cn(
        "flex h-full w-full flex-col rounded-lg border border-border p-4",
        "transition-colors hover:border-primary/40",
      )}
    >
      {hasTopActions && (
        <div className="mb-3 flex h-8 items-center justify-end gap-0.5">
          {isOwner && onDelete && (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              className="rounded-full"
              aria-label="Удалить проект"
              onClick={handleDelete}
            >
              <Icon icon="ph:trash" />
            </Button>
          )}

          {isOwner && onEdit && (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              className="rounded-full"
              aria-label="Редактировать проект"
              onClick={handleEdit}
            >
              <Icon icon="ph:pencil-simple-line" />
            </Button>
          )}

          {!isOwner && onFavorite && (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              aria-label={
                isFavoriteByMe
                  ? "Убрать из избранного"
                  : "Добавить в избранное"
              }
              className="rounded-full"
              onClick={handleFavorite}
            >
              <Icon
                icon={isFavoriteByMe ? "ph:bookmark-fill" : "ph:bookmark"}
                className={isFavoriteByMe ? "text-primary" : undefined}
              />
            </Button>
          )}
        </div>
      )}

      {/* 1. Название турнира */}
      <h2 className="leading-1.3 line-clamp-2 text-[18px] font-semibold wrap-anywhere">
        {title}
      </h2>

      {/* 2. Тег заявившейся команды (только во вкладке «Заявки») */}
      {activeRequest && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            navigate(`/teams/${activeRequest.teamId}`);
          }}
          className="mt-2 flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-primary/50 bg-transparent px-3 py-1 text-left text-[13px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5"
        >
          <span className="truncate">Команда: {activeRequest.teamName}</span>
          <Icon icon="ph:arrow-up-right" className="size-4 shrink-0" />
        </button>
      )}

      {/* 3. Теги */}
      <div className="mt-2.5 flex flex-wrap gap-1">
        {tags.map((tag) => (
          <Tag
            key={tag}
            label={tag}
            className="rounded-2xl bg-(--secondary-button) text-[13px] font-normal"
          />
        ))}
      </div>

      {/* 4. Остальная текстовая информация + 5. Кнопка/заглушка внизу */}
      <div className="mt-3 flex grow flex-col justify-between gap-4">
        <div className="flex flex-col gap-2">
          {description && (
            <div className="flex min-w-0 items-center gap-1 text-[14px]">
              <Icon
                icon="ph:buildings"
                className="shrink-0 text-xl text-muted-foreground"
              />
              <span className="min-w-0 truncate">{description}</span>
            </div>
          )}

          <div className="flex items-center gap-1 text-[14px]">
            <Icon
              icon="ph:calendar-dots"
              className="shrink-0 text-xl text-muted-foreground"
            />
            <span>
              {startDate} — {endDate}
            </span>
          </div>

          <div className="leading-1.4 flex min-w-0 items-center gap-1 text-[14px] font-normal">
            <Icon
              icon="ph:map-pin"
              className="shrink-0 text-xl text-muted-foreground"
            />
            <span className="min-w-0 truncate">{location}</span>
          </div>

          {hasParticipants && (
            <div className="flex items-center gap-1 text-[14px]">
              <Icon
                icon="ph:user"
                className="shrink-0 text-xl text-muted-foreground"
              />
              <p>
                {participantsApproved} / {participantsCount} участников
              </p>
            </div>
          )}
        </div>

        {renderBottomAction()}
      </div>
    </Link>
  );
}
