import { useState } from "react";

import { useCompetitions } from "@/entities/competition";
import type { Competition } from "@/entities/competition";
import { useTeams } from "@/entities/team";
import type { Team } from "@/entities/team";
import type { TChatbotWrapper } from "@/entities/review/model/types";
import {
  ApplyCompetitionModal,
  InviteTeamModal,
  ParticipationActionModal,
  type ParticipationActionTarget,
} from "@/features/participation-modals";
import { formatDate } from "@/shared/lib/format-date";
import type { CarouselApi } from "@/shared/ui/carousel";
import { CompetitionCard } from "@/widgets/competition-card";
import { TeamCard } from "@/widgets/team-card";

import { ChatbotBtn } from "./chatbot-btn";
import { ChatbotMessage } from "./chatbot-message";
import { ChatbotNavigate } from "./chatbot-navigate";
import { ChatbotRender } from "./chatbot-render";
import { ChatbotTabs } from "./chatbot-tabs";
import { CompetitionsError } from "./competitions-error";
import { ProjectsSkeleton } from "./competitions-skeleton";

export type TTabId = "upcoming" | "teams";

const CAROUSEL_PAGE_SIZE = 10;

const TABS: { id: TTabId; label: string }[] = [
  { id: "upcoming", label: "Ближайшие турниры" },
  { id: "teams", label: "Новые команды" },
];

type ProjectsCarouselProps = {
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
  projects: Competition[];
  emptyText: string;
  onApi: (api: CarouselApi) => void;
  onRespond: (competition: Competition) => void;
  onWithdraw: (
    competition: Competition,
    teamId: string,
    teamName: string,
  ) => void;
};

function ProjectsCarousel({
  isPending,
  isError,
  refetch,
  projects,
  emptyText,
  onApi,
  onRespond,
  onWithdraw,
}: ProjectsCarouselProps) {
  if (isPending) {
    return <ProjectsSkeleton />;
  }
  if (isError) {
    return <CompetitionsError onRetry={refetch} />;
  }
  if (projects.length === 0) {
    return <ChatbotMessage text={emptyText} />;
  }

  const items = projects.map((project) => ({
    id: project.competitionId,
    card: (
      <div className="h-full w-68.25 rounded-lg bg-background">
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
          participantsCount={project.participantsCount}
          participantsApproved={project.participantsApproved}
          pendingParticipants={project.pendingParticipants}
          requestStatus={project.requestStatus}
          myApplications={project.myApplications}
          onRespond={() => onRespond(project)}
          onWithdraw={(_, teamId, teamName) =>
            onWithdraw(project, teamId, teamName)
          }
        />
      </div>
    ),
  }));

  return <ChatbotRender items={items} api={onApi} />;
}

type TeamsCarouselProps = {
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
  teams: Team[];
  emptyText: string;
  onApi: (api: CarouselApi) => void;
  onInvite: (team: Team) => void;
};

function TeamsCarousel({
  isPending,
  isError,
  refetch,
  teams,
  emptyText,
  onApi,
  onInvite,
}: TeamsCarouselProps) {
  if (isPending) {
    return <ProjectsSkeleton />;
  }
  if (isError) {
    return <CompetitionsError onRetry={refetch} />;
  }
  if (teams.length === 0) {
    return <ChatbotMessage text={emptyText} />;
  }

  const items = teams.map((team) => ({
    id: team.teamId,
    card: (
      <div className="h-full w-68.25 rounded-lg bg-background">
        <TeamCard
          teamId={team.teamId}
          name={team.name}
          organizationName={team.organizationShortName}
          coachFullName={team.coachFullName}
          tags={team.tags.map((tag) => tag.name)}
          location={team.location}
          isOwner={team.isCreatedByMe}
          showInviteButton
          onInvite={() => onInvite(team)}
        />
      </div>
    ),
  }));

  return <ChatbotRender items={items} api={onApi} />;
}

export function ChatbotWrapper({
  onTabChange,
  title,
  buttonText,
  onButtonClick,
}: TChatbotWrapper) {
  const [activeTab, setActiveTab] = useState<TTabId>("upcoming");
  const [api, setApi] = useState<CarouselApi>();
  const [applyTarget, setApplyTarget] = useState<{
    competitionId: string;
    title: string;
    gender: string;
    ageGroupBirthYear: number | null;
  } | null>(null);
  const [inviteTarget, setInviteTarget] = useState<{
    teamId: string;
    name: string;
    gender: string;
    ageGroupBirthYear: number | null;
  } | null>(null);
  const [actionTarget, setActionTarget] =
    useState<ParticipationActionTarget | null>(null);

  const competitionsQuery = useCompetitions({
    upcomingOnly: true,
    competitionSort: "start_at_asc",
    pageSize: CAROUSEL_PAGE_SIZE,
  });

  const teamsQuery = useTeams({
    teamSort: "date",
    pageSize: CAROUSEL_PAGE_SIZE,
  });

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as TTabId);
    onTabChange?.(tabId);
  };

  const upcomingCompetitions =
    competitionsQuery.data?.pages.flatMap((page) => page.items) ?? [];

  const newestTeams =
    teamsQuery.data?.pages.flatMap((page) => page.items) ?? [];

  const renderTab = () => {
    if (activeTab === "upcoming") {
      return (
        <ProjectsCarousel
          isPending={competitionsQuery.isPending}
          isError={competitionsQuery.isError}
          refetch={() => competitionsQuery.refetch()}
          projects={upcomingCompetitions}
          emptyText="Пока нет запланированных турниров"
          onApi={setApi}
          onRespond={(project) =>
            setApplyTarget({
              competitionId: project.competitionId,
              title: project.title,
              gender: project.gender,
              ageGroupBirthYear: project.ageGroupBirthYear,
            })
          }
          onWithdraw={(project, teamId, teamName) =>
            setActionTarget({
              type: "withdraw",
              competitionId: project.competitionId,
              teamId,
              competitionTitle: project.title,
              teamName,
            })
          }
        />
      );
    }

    return (
      <TeamsCarousel
        isPending={teamsQuery.isPending}
        isError={teamsQuery.isError}
        refetch={() => teamsQuery.refetch()}
        teams={newestTeams}
        emptyText="Пока нет созданных команд"
        onApi={setApi}
        onInvite={(team) =>
          setInviteTarget({
            teamId: team.teamId,
            name: team.name,
            gender: team.gender,
            ageGroupBirthYear: team.ageGroupBirthYear,
          })
        }
      />
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-6">
        <ChatbotTabs
          tabs={TABS}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />

        <ChatbotNavigate
          onPrev={() => api?.scrollPrev()}
          onNext={() => api?.scrollNext()}
        />
      </div>

      {renderTab()}

      <ChatbotBtn
        buttonTitle={title}
        buttonText={buttonText}
        onButtonClick={onButtonClick}
      />

      <ApplyCompetitionModal
        open={Boolean(applyTarget)}
        competitionId={applyTarget?.competitionId ?? null}
        competitionTitle={applyTarget?.title}
        competitionGender={applyTarget?.gender}
        competitionBirthYear={applyTarget?.ageGroupBirthYear}
        onOpenChange={(open) => !open && setApplyTarget(null)}
      />

      <InviteTeamModal
        open={Boolean(inviteTarget)}
        teamId={inviteTarget?.teamId ?? null}
        teamName={inviteTarget?.name}
        teamGender={inviteTarget?.gender}
        teamBirthYear={inviteTarget?.ageGroupBirthYear}
        onOpenChange={(open) => !open && setInviteTarget(null)}
      />

      <ParticipationActionModal
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </div>
  );
}
