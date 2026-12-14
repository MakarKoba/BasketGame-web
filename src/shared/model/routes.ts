import "react-router";

/**
 * Константы URL. Добавляй сегменты с `:имя` там, где нужен динамический параметр.
 * Дальше для каждого такого пути допиши запись в `PathParams` (тем же литералом пути).
 *
 * `declare module "react-router"` + `Register.params` — чтобы `useParams()` знал типы
 * по текущему маршруту (см. доку react-router про типизацию роутов).
 */
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  ONBOARDING: "/onboarding",
  REGISTER_CHECK_EMAIL: "/register/check-email",
  REGISTER_VERIFY_EMAIL: "/register/verify-email/:token",
  REGISTER_VERIFY_EMAIL_FALLBACK: "/:token",
  PROJECTS: "/projects",
  TEAMS: "/teams",
  RESET_PASSWORD_CONFIRM: "/password-reset/confirm/:uid/:token",
  // QA: "/qa",
  // QA_DETAILS: "/qa/:id",
  // QA_CREATE: "/qa/create",
  // QA_EDIT: "/qa/:id/edit",
  ABOUT: "/about",
  HELP: "/help",
  DOCUMENTS: "/documents",
  PROFILE: "/profile",
  SETTINGS: "/settings",
  ACCOUNT: "/account",
  FORBIDDEN: "/403",
  NOT_FOUND: "/404",
  SERVER_ERROR: "/500",
  NAME_PAGE_1: "/name_page_1/:id",
} as const;

export type PathParams = {
  [ROUTES.REGISTER_VERIFY_EMAIL]: {
    token: string;
  };
  [ROUTES.REGISTER_VERIFY_EMAIL_FALLBACK]: {
    token: string;
  };
  [ROUTES.NAME_PAGE_1]: {
    id: string;
  };
  // [ROUTES.QA_DETAILS]: {
  //   id: string;
  // };
  // [ROUTES.QA_EDIT]: {
  //   id: string;
  // };
  [ROUTES.RESET_PASSWORD_CONFIRM]: {
    uid: string;
    token: string;
  };
};

declare module "react-router" {
  interface Register {
    params: PathParams;
  }
}
