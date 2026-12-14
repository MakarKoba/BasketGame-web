import type { NavigationItem } from "@/shared/ui/navigation";

export const navigationConfigs = {
  footer: [
    { id: "competitions", label: "Турниры", to: "/projects" },
    { id: "teams", label: "Команды", to: "/teams" },
    { id: "about", label: "О нас", to: "/about" },
    { id: "documents", label: "Документы", to: "/documents" },
  ],

  header: [
    { id: "projects", label: "Турниры", to: "/projects" },
    { id: "teams", label: "Команды", to: "/teams" },
    { id: "about", label: "О нас", to: "/about" },
  ],
} satisfies Record<string, NavigationItem[]>;