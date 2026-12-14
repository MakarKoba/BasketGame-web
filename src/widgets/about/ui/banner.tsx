import { Button } from "@/shared/ui/button";
import { openAuthRegister } from "@/widgets/registration/model/auth-modal-actions";

export function Banner({ isAuthed }: { isAuthed: boolean }) {
  return (
    <section
      className={`px-4 md:mx-20 md:px-20 ${isAuthed ? "py-[46.5px] md:pbs-20 md:pbe-[56px]" : "py-[36.5px] md:py-[74.5px]"} rounded-2xl bg-[url('@/shared/assets/images/greetingText.png')] bg-cover bg-center font-['Raleway']`}
    >
      <div className="max-w-600">
        <span className="text-xl font-semibold text-[var(--focused)] uppercase">
          Привет!
        </span>
        <h1 className="text-[54px] font-bold">Мы — BasketGame</h1>
        <h2 className="text-[26px] font-bold md:text-[46px]">
          Платформа баскетбольных турниров и команд
        </h2>
        <div
          className={`mbs-12 max-w-md text-lg md:font-semibold ${isAuthed ? "leading-[1.3]" : "leading-[1.5]"}`}
        >
          <p className="mbe-4">
            Здесь можно быстро найти подходящие баскетбольные соревнования,
            заявить свою команду или пригласить соперников на турнир.
          </p>
          <div>
            <span>Что мы делаем?</span>
            <ul className="list-disc">
              <li className="ms-7">
                Помогаем организаторам публиковать турниры и формировать сетку
                участников.
              </li>
              <li className="ms-7">
                Объединяем спортивные школы, клубы, тренеров и команды.
              </li>
              <li className="ms-7">
                Упрощаем подачу заявок и отправку приглашений на соревнования.
              </li>
            </ul>
          </div>
        </div>
        {!isAuthed && (
          <Button
            onClick={openAuthRegister}
            size="lg"
            className="mbs-10 w-full px-10 md:mbs-16 md:w-auto"
          >
            Зарегистрироваться
          </Button>
        )}
      </div>
    </section>
  );
}

