import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Icon } from "@iconify/react";
import Logo from "@/shared/assets/icons/logo.png";
import { navigationConfigs } from "@/shared/config";
import { Button } from "@/shared/ui/button";
import { Navigation } from "@/shared/ui/navigation";
import { useModal } from "@/shared/lib/hooks";
import { useIsAuthed } from "@/shared/lib/auth";
import { LoginModal } from "@/features/login-modal";
import { ProfileMenu } from "./profile-menu";
import { ResetPasswordModal } from "@/features/reset-password";
import { openAuthRegister } from "@/widgets/registration/model/auth-modal-actions";

export function Header() {
  const headerItems = navigationConfigs.header;
  const [isOpen, setIsOpen] = useState(false);
  const loginModal = useModal();
  const resetPasswordModal = useModal();
  const authed = useIsAuthed();

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <header className="relative z-50 flex items-center justify-between bg-background px-20 py-4 font-['Raleway'] max-md:px-5">
      <Link to="/" className="flex items-center">
        <img src={Logo} alt="logo" className="h-9 w-auto object-contain"/>
      </Link>

      <Navigation
        items={headerItems}
        listClassName="flex gap-9 text-lg font-semibold max-md:hidden"
      />

      <div className="flex items-center gap-10 max-md:gap-4">
        <Button
          variant="ghost"
          onClick={() => setIsOpen(true)}
          className="relative z-50 hidden text-2xl max-md:block"
          aria-label="Открыть меню"
        >
          <Icon icon="ph:list" height={24} />
        </Button>

        {authed ? (
          <ProfileMenu />
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={loginModal.openModal}
            className="flex items-center gap-1.5 px-2 py-1 text-sm font-semibold"
          >
            <Icon icon="ph:sign-in" height={24} className="h-3.5 w-3.5" />
            Войти
          </Button>
        )}
      </div>

      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className="absolute inset-0 bg-background/60 backdrop-blur-md"
          onClick={() => setIsOpen(false)}
        />

        <div
          className={`absolute top-0 left-0 flex h-full w-[70%] flex-col gap-6 border-r border-border bg-background px-6 py-8 shadow-2xl transition-transform duration-300 ease-out ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <Button
            variant="ghost"
            onClick={() => setIsOpen(false)}
            className="absolute top-4 right-4 text-2xl"
            aria-label="Закрыть меню"
          >
            <Icon icon="mdi:close" />
          </Button>

          <div className="mt-10 flex flex-col gap-6">
            <Navigation
              items={headerItems}
              listClassName="flex flex-col gap-6 text-md font-semibold"
              onItemClick={() => setIsOpen(false)}
            />
          </div>
        </div>
      </div>

      <LoginModal
        open={loginModal.open}
        onOpenChange={loginModal.setOpen}
        onOpenRegister={openAuthRegister}
        onOpenResetPassword={() => {
          loginModal.closeModal();
          resetPasswordModal.openModal();
        }}
      />
      <ResetPasswordModal
        open={resetPasswordModal.open}
        onClose={resetPasswordModal.closeModal}
        onBack={() => {
          resetPasswordModal.closeModal();
          loginModal.openModal()
        }}
      />
    </header>
  );
}
