import { useSearchParams } from "react-router";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { PageContainer } from "@/shared/ui/page-container";

type DocKey = "privacy" | "consent";

function PrivacyPolicyContent() {
  return (
    <article className="space-y-6 text-[15px] leading-relaxed text-foreground">
      <header className="border-b border-border pb-4">
        <h2 className="text-2xl font-bold">
          Политика конфиденциальности платформы BasketGame
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Редакция от 01.12.2026
        </p>
      </header>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">1. Общие положения</h3>
        <p>
          Настоящая Политика конфиденциальности определяет порядок обработки и
          защиты информации о пользователях информационно-организационной
          спортивной платформы <strong>BasketGame</strong> (далее — «Платформа»),
          предназначенной для организации баскетбольных турниров, формирования
          составов команд, подачи и рассмотрения заявок и приглашений на участие
          в соревнованиях.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">
          2. Состав обрабатываемых данных
        </h3>
        <p>При регистрации и использовании Платформы обрабатываются:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            учётные данные пользователя: фамилия, имя, отчество, адрес
            электронной почты, контактный номер телефона;
          </li>
          <li>
            сведения о спортивных организациях, тренерах, представителях
            турниров, командах (название, возрастная группа, пол состава,
            город и регион) и заявках на участие в соревнованиях;
          </li>
          <li>
            технические данные сессии (файлы cookie, IP-адрес, параметры
            браузера), необходимые для авторизации и обеспечения безопасности
            работы Платформы.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">3. Цели обработки данных</h3>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            предоставление доступа к личному кабинету, созданию и управлению
            командами и баскетбольными турнирами;
          </li>
          <li>
            обеспечение взаимодействия между организаторами турниров,
            представителями и тренерами команд (отображение контактных данных
            исключительно авторизованным участникам Платформы);
          </li>
          <li>
            направление сервисных уведомлений о регистрации, статусе заявок и
            приглашений на турниры.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">
          4. Условия доступа и защита информации
        </h3>
        <p>
          Контактные данные тренеров команд и представителей турниров (ФИО,
          телефон, электронная почта) скрыты от неавторизованных посетителей и
          предоставляются только зарегистрированным пользователям Платформы для
          согласования организационных вопросов проведения соревнований.
        </p>
        <p>
          Платформа принимает необходимые организационные и технические меры для
          защиты персональных данных от неправомерного доступа, изменения,
          раскрытия или уничтожения.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">5. Права пользователя</h3>
        <p>
          Пользователь вправе в любой момент обновить свои данные в настройках
          профиля, запросить информацию об обработке своих персональных данных
          или отозвать согласие на их обработку путём удаления учётной записи.
        </p>
      </section>
    </article>
  );
}

function PersonalDataConsentContent() {
  return (
    <article className="space-y-6 text-[15px] leading-relaxed text-foreground">
      <header className="border-b border-border pb-4">
        <h2 className="text-2xl font-bold">
          Согласие на обработку персональных данных
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Редакция от 01.12.2026
        </p>
      </header>

      <section className="space-y-2">
        <p>
          Регистрируясь на спортивной платформе <strong>BasketGame</strong> и
          проставляя отметку в соответствующем поле формы регистрации, я,
          действуя свободно, своей волей и в своём интересе, даю конкретное,
          предметное, информированное, сознательное и однозначное согласие на
          обработку моих персональных данных в соответствии с Федеральным
          законом от 27.07.2006 № 152-ФЗ «О персональных данных».
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">
          1. Перечень персональных данных
        </h3>
        <ul className="list-disc space-y-1 pl-6">
          <li>фамилия, имя, отчество;</li>
          <li>адрес электронной почты (e-mail);</li>
          <li>контактный номер телефона;</li>
          <li>
            сведения о привязке к спортивным организациям, тренерскому или
            организаторскому составу в рамках Платформы.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">
          2. Действия и способы обработки
        </h3>
        <p>
          Согласие предоставляется на осуществление любых действий (операций) с
          персональными данными с использованием средств автоматизации или без
          использования таких средств, включая сбор, запись, систематизацию,
          накопление, хранение, уточнение (обновление, изменение), извлечение,
          использование, передачу (предоставление авторизованным пользователям
          Платформы для связи по вопросам участия в турнирах), блокирование,
          удаление и уничтожение персональных данных.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">
          3. Срок действия и порядок отзыва
        </h3>
        <p>
          Настоящее согласие действует с момента его предоставления при
          регистрации на Платформе до момента удаления учётной записи
          пользователя или отзыва согласия путём направления обращения через
          раздел «Поддержка» / настройки аккаунта.
        </p>
      </section>
    </article>
  );
}

const DocumentsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeDoc: DocKey =
    searchParams.get("doc") === "consent" ? "consent" : "privacy";

  const selectDoc = (doc: DocKey) => {
    setSearchParams({ doc }, { replace: true });
  };

  return (
    <PageContainer className="py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold md:text-3xl">Документы</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Правовая информация и правила обработки данных платформы BasketGame
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        <Button
          type="button"
          size="lg"
          variant={activeDoc === "privacy" ? "default" : "outline"}
          className={cn("rounded-xl")}
          onClick={() => selectDoc("privacy")}
        >
          Политика конфиденциальности
        </Button>

        <Button
          type="button"
          size="lg"
          variant={activeDoc === "consent" ? "default" : "outline"}
          className={cn("rounded-xl")}
          onClick={() => selectDoc("consent")}
        >
          Согласие на обработку персональных данных
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-background p-6 md:p-8">
        {activeDoc === "privacy" ? (
          <PrivacyPolicyContent />
        ) : (
          <PersonalDataConsentContent />
        )}
      </div>
    </PageContainer>
  );
};

export const Component = DocumentsPage;
