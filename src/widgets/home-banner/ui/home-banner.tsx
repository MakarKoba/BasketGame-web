import { Link } from "react-router";

import { useIsAuthed } from "@/shared/lib/auth";
import { ROUTES } from "@/shared/model/routes";
import { Button } from "@/shared/ui/button";
import { openAuthRegister } from "@/widgets/registration/model/auth-modal-actions";

export function HomeBanner() {
  const isAuthed = useIsAuthed();

  return (
    <section className="mx-4 rounded-2xl bg-[url('@/shared/assets/images/greetingText.png')] bg-cover bg-center px-4 pt-20 pb-8 md:mx-20 md:px-15 md:py-36">
      <div className="max-w-full md:max-w-[580px]">
        <h1 className="text-[28px] leading-[1.15] font-bold tracking-tight md:text-[44px]">
          BasketGame — здесь баскетбольные турниры
        </h1>

        <p className="mbs-5 max-w-[500px] text-[16px] leading-[1.5] text-muted-foreground md:text-[18px]">
          Подбирайте соревнования по возрасту и уровню подготовки или
          организуйте собственный турнир.
        </p>

        {isAuthed ? (
          <div className="mbs-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:mbs-14 md:gap-4">
            <Button asChild size="lg" className="px-8">
              <Link to={ROUTES.PROJECTS}>Турниры</Link>
            </Button>

            <Button asChild size="lg" variant="outline" className="px-8">
              <Link to={ROUTES.ABOUT}>О нас</Link>
            </Button>

            <Button asChild size="lg" variant="ghost" className="px-6">
              <Link to={ROUTES.PROFILE}>Профиль</Link>
            </Button>
          </div>
        ) : (
          <div className="mbs-10 flex flex-col gap-4 md:mbs-14 md:flex-row md:gap-5">
            <Button
              onClick={openAuthRegister}
              size="lg"
              className="w-full px-10 md:w-auto"
            >
              Зарегистрироваться
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full px-10 md:w-auto"
            >
              <Link to={ROUTES.ABOUT}>Узнать о нас</Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
