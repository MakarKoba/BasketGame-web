import { useState } from "react";

export function useTeamsPage() {
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  const openCreateModal = () => {
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setCreateModalOpen(false);
  };

  return {
    search,
    setSearch,
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
  };
}
