import type { CurrentUserProfile } from "@/shared/api/profile";
import type { AccountProfileProps } from "@/widgets/account";

function formatFullName(profile: CurrentUserProfile): string {
  return [profile.last_name, profile.first_name, profile.second_name]
    .filter(Boolean)
    .join(" ");
}

export function buildAccountProfileProps(
  profile: CurrentUserProfile,
): AccountProfileProps {
  return {
    profile: {
      avatar: profile.avatar_url,
      name: formatFullName(profile) || profile.email,
    },
    details: [
      {
        label: "Email",
        value: profile.email,
      },
      {
        label: "Телефон",
        value: profile.phone_number || "Не указан",
      },
      {
        label: "Организации",
        value: profile.organization || "Не указаны",
      },
      {
        label: "Статус аккаунта",
        value: profile.is_blocked
          ? "Заблокирован"
          : profile.is_active
            ? "Активен"
            : "Неактивен",
      },
      {
        label: "Профиль заполнен",
        value: profile.is_onboarded ? "Да" : "Нет",
      },
      {
        label: "Согласие с условиями",
        value: profile.is_terms_agreed ? "Получено" : "Не получено",
      },
    ],
  };
}
