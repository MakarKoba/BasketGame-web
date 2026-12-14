import React from "react";
import { Icon } from "@iconify/react";

import { Button } from "@/shared/ui/button";
import AvatarPlaceholder from "@/shared/assets/images/avatar-placeholder.svg";
import type { AccountProfileProps } from "@/widgets/account/model/types";
import { ProfileHeaderModal } from "@/widgets/account/ui/profile-header-modal";

export const AccountProfile = ({
  profile: profileData,
  details,
}: AccountProfileProps) => {
  const [activeModal, setActiveModal] = React.useState<"header" | null>(null);

  const visibleDetails = details.filter((item) => Boolean(item.value));

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[413px_1fr]">
      <aside className="w-full rounded-[20px] border border-border bg-card px-5 py-6 sm:px-8 sm:pt-10 sm:pb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-muted-foreground">
            {profileData.rating != null && (
              <>
                <Icon icon="mdi:star-outline" className="h-7 w-7" />
                <span className="text-[14px] leading-[140%] font-normal text-foreground">
                  {profileData.rating.toFixed(1)}
                </span>
              </>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setActiveModal("header")}
            className="h-6 w-6 p-0"
          >
            <Icon
              icon="ph:pencil-simple-line"
              className="h-5 w-5 text-foreground"
            />
          </Button>
        </div>

        <div className="mt-1 flex flex-col items-center text-center">
          <img
            src={profileData.avatar || AvatarPlaceholder}
            alt={profileData.name}
            className="h-32 w-32 rounded-full object-cover sm:h-45 sm:w-45"
          />

          {profileData.status && (
            <p className="mt-6 text-[16px] leading-[150%] text-muted-foreground">
              {profileData.status}
            </p>
          )}

          {profileData.name && (
            <h2 className="mt-2 text-[26px] leading-8 font-bold text-foreground">
              {profileData.name}
            </h2>
          )}

          {profileData.location && (
            <div className="mt-4 flex items-center gap-1 text-[16px] leading-[150%] text-muted-foreground">
              <Icon icon="mdi:map-marker" className="h-6 w-6" />
              <span>{profileData.location}</span>
            </div>
          )}
        </div>
      </aside>

      <main className="flex flex-col rounded-xl border border-border bg-card px-5 py-6 font-raleway sm:px-8 sm:pt-10 sm:pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-[18px] leading-[150%] font-semibold text-foreground">
            Данные профиля
          </h3>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setActiveModal("header")}
            className="text-foreground hover:text-foreground"
          >
            <Icon icon="ph:pencil-simple-line" className="h-5 w-5" />
          </Button>
        </div>

        <div className="mt-5 flex flex-col divide-y divide-border">
          {visibleDetails.map((item) => (
            <div
              key={item.label}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <span className="text-[14px] text-muted-foreground">
                {item.label}
              </span>
              <span className="text-[16px] font-medium text-foreground sm:text-right">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </main>

      {activeModal === "header" && (
        <ProfileHeaderModal
          open
          onOpenChange={(open) => setActiveModal(open ? "header" : null)}
        />
      )}
    </div>
  );
};
