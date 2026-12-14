import { Icon } from "@iconify/react";
import { useCallback } from "react";
import { Link, useNavigate } from "react-router";

import { useIsAuthed } from "@/shared/lib/auth";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Tag } from "@/shared/ui/tag";

export type TeamCardInvitationAction = {
  competitionId: string;
  competitionTitle: string;
  requestStatus: "pending" | "approve" | "reject";
  direction: "invitation" | "application";
  canApprove: boolean;
  canReject: boolean;
};

type TeamCardProps = {
  teamId: string;
  name: string;
  organizationName: string;
  coachFullName: string | null;
  tags: string[];
  location: string;
  isOwner?: boolean;
  showInviteButton?: boolean;
  activeInvitation?: TeamCardInvitationAction | null;
  onInvite?: (teamId: string) => void;
  onApproveInvitation?: (competitionId: string, teamId: string) => void;
  onRejectInvitation?: (competitionId: string, teamId: string) => void;
  onEdit?: (teamId: string) => void;
  onDelete?: (teamId: string) => void;
};

export function TeamCard({
  teamId,
  name,
  organizationName,
  coachFullName,
  tags,
  location,
  isOwner,
  showInviteButton = true,
  activeInvitation,
  onInvite,
  onApproveInvitation,
  onRejectInvitation,
  onEdit,
  onDelete,
}: TeamCardProps) {
  const isAuthed = useIsAuthed();
  const navigate = useNavigate();

  const handleInvite = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      onInvite?.(teamId);
    },
    [onInvite, teamId],
  );

  const handleApprove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeInvitation) {
        onApproveInvitation?.(activeInvitation.competitionId, teamId);
      }
    },
    [activeInvitation, onApproveInvitation, teamId],
  );

  const handleReject = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeInvitation) {
        onRejectInvitation?.(activeInvitation.competitionId, teamId);
      }
    },
    [activeInvitation, onRejectInvitation, teamId],
  );

  const handleEdit = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      onEdit?.(teamId);
    },
    [onEdit, teamId],
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      onDelete?.(teamId);
    },
    [onDelete, teamId],
  );

  const hasOwnerActions = Boolean(isOwner && (onEdit || onDelete));
  const isInviteDisabled = !isAuthed;

  const renderBottomAction = () => {
    if (
      activeInvitation &&
      activeInvitation.requestStatus === "pending" &&
      (activeInvitation.canApprove || activeInvitation.canReject)
    ) {
      return (
        <div className="grid grid-cols-2 gap-2">
          {activeInvitation.canApprove && (
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-xl border-primary text-[14px] font-semibold text-foreground hover:bg-primary/5"
              onClick={handleApprove}
            >
              Принять
            </Button>
          )}
          {activeInvitation.canReject && (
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

    if (activeInvitation?.requestStatus === "approve") {
      return (
        <div className="flex h-10 w-full items-center justify-center rounded-xl border border-primary/40 bg-primary/5 px-3 text-[14px] font-medium text-foreground select-none">
          Приглашение принято
        </div>
      );
    }

    if (!showInviteButton) {
      return null;
    }

    return (
      <Button
        className={cn(
          "flex h-10 w-full items-center justify-center gap-1 rounded-xl border text-[16px] font-semibold",
          isInviteDisabled
            ? "border-(--color-light-gray-200) bg-muted text-muted-foreground"
            : "border-primary text-foreground hover:bg-primary/5",
        )}
        onClick={handleInvite}
        variant="ghost"
        type="button"
        disabled={isInviteDisabled}
      >
        <Icon icon="ph:chats-teardrop-light" className="text-xl" />
        <span>Пригласить</span>
      </Button>
    );
  };
  return (
    <Link
      to={`/teams/${teamId}`}
      className={cn(
        "flex h-full w-full flex-col rounded-lg border border-border p-4",
        "transition-colors hover:border-primary/40",
      )}
    >
      {hasOwnerActions && (
        <div className="mb-3 flex h-8 items-center justify-end gap-0.5">
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              className="rounded-full"
              aria-label="Удалить команду"
              onClick={handleDelete}
            >
              <Icon icon="ph:trash" />
            </Button>
          )}

          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              className="rounded-full"
              aria-label="Редактировать команду"
              onClick={handleEdit}
            >
              <Icon icon="ph:pencil-simple-line" />
            </Button>
          )}
        </div>
      )}

      {/* 1. Название команды */}
      <h2 className="leading-1.3 line-clamp-2 text-[18px] font-semibold wrap-anywhere">
        {name}
      </h2>

      {/* 2. Тег турнира (если есть приглашение) */}
      {activeInvitation && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            navigate(`/projects/${activeInvitation.competitionId}`);
          }}
          className="mt-2 flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-primary/50 bg-transparent px-3 py-1 text-left text-[13px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5"
        >
          <span className="truncate">
            Турнир: {activeInvitation.competitionTitle}
          </span>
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
          {organizationName && (
            <div className="flex min-w-0 items-center gap-1 text-[14px]">
              <Icon
                icon="ph:buildings"
                className="shrink-0 text-xl text-muted-foreground"
              />
              <span className="min-w-0 truncate">{organizationName}</span>
            </div>
          )}

          {isAuthed && coachFullName && (
            <div className="flex min-w-0 items-center gap-1 text-[14px]">
              <Icon
                icon="ph:user"
                className="shrink-0 text-xl text-muted-foreground"
              />
              <span className="min-w-0 truncate">{coachFullName}</span>
            </div>
          )}

          {location && (
            <div className="leading-1.4 flex min-w-0 items-center gap-1 text-[14px] font-normal">
              <Icon
                icon="ph:map-pin"
                className="shrink-0 text-xl text-muted-foreground"
              />
              <span className="min-w-0 truncate">{location}</span>
            </div>
          )}
        </div>

        {renderBottomAction()}
      </div>
    </Link>
  );
}
