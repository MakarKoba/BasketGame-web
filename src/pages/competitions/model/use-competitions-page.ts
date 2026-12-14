import { useState } from "react";
import {
  useDeleteCompetition,
  useCompetition,
} from "@/entities/competition";
import { useCompetitionStatus } from "@/shared/lib/hooks";

export function useCompetitionsPage(isEmployer: boolean, isAuthed: boolean) {
  const [tab, setTab] = useState("catalog");
  const activeTab = isAuthed ? tab : "catalog";
  const status = useCompetitionStatus(activeTab, isEmployer);
  const [search, setSearch] = useState("");

  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  const [editProjectId, setEditProjectId] = useState<string | null>(null);

  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null);

  const [inviteModal, setInviteModal] = useState<{
    open: boolean;
    userId: string | null;
  }>({
    open: false,
    userId: null,
  });

  // ==========================
  // API
  // ==========================

  const { mutate: removeProject } = useDeleteCompetition();

  const { data: editProject } = useCompetition(editProjectId ?? undefined);

  // ==========================
  // Actions
  // ==========================

  const openCreateModal = () => {
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setCreateModalOpen(false);
  };

  const openEditModal = (competitionId: string) => {
    setEditProjectId(competitionId);
  };

  const closeEditModal = () => {
    setEditProjectId(null);
  };

  const askDeleteProject = (competitionId: string) => {
    setDeleteProjectId(competitionId);
  };

  const closeDeleteModal = () => {
    setDeleteProjectId(null);
  };

  const confirmDeleteProject = () => {
    if (!deleteProjectId) return;

    removeProject(deleteProjectId);

    setDeleteProjectId(null);
  };

  const openInviteModal = (userId: string) => {
    setInviteModal({
      open: true,
      userId,
    });
  };

  const closeInviteModal = () => {
    setInviteModal({
      open: false,
      userId: null,
    });
  };

  return {
    // filters
    tab,
    setTab,
    activeTab,
    status,

    search,
    setSearch,

    // create
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,

    // edit
    editProjectId,
    editProject,
    openEditModal,
    closeEditModal,

    // delete
    deleteProjectId,
    askDeleteProject,
    closeDeleteModal,
    confirmDeleteProject,

    // invite
    inviteModal,
    openInviteModal,
    closeInviteModal,
  };
}