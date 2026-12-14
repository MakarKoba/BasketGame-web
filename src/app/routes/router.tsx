import { createBrowserRouter } from "react-router";
import { lazy } from "react";
import { App } from "@/app/app";
import { ProtectedRoute } from "@/shared/ui/protected-route/protected-route";
import { ROUTES } from "@/shared/model/routes";
import { RouteErrorPage } from "@/pages/error-pages/route-error-page";

const RegisterPage = lazy(() =>
  import("@/pages/register/ui/register-page").then((m) => ({
    default: m.Component,
  })),
);
const CheckEmailPage = lazy(() =>
  import("@/pages/register/ui/check-email-page").then((m) => ({
    default: m.Component,
  })),
);
const VerifyEmailPage = lazy(() =>
  import("@/pages/register/ui/verify-email-page").then((m) => ({
    default: m.Component,
  })),
);
const ResetPasswordConfirmPage = lazy(() =>
  import("@/pages/reset-password/reset-password-confirm-page").then((m) => ({
    default: m.Component,
  })),
);
const CompetitionsPage = lazy(() =>
  import("@/pages/competitions/competitions-page").then((m) => ({
    default: m.Component,
  })),
);
const CompetitionDetails = lazy(() =>
  import("@/pages/competition-details/competition-details").then((m) => ({
    default: m.Component,
  })),
);
const TeamsPage = lazy(() =>
  import("@/pages/teams/teams-page").then((m) => ({
    default: m.Component,
  })),
);
const TeamDetails = lazy(() =>
  import("@/pages/team-details/team-details").then((m) => ({
    default: m.Component,
  })),
);
const ProfilePage = lazy(() =>
  import("@/pages/profile/profile-page").then((m) => ({
    default: m.Component,
  })),
);
const SettingsPage = lazy(() =>
  import("@/pages/settings/settings-page").then((m) => ({
    default: m.Component,
  })),
);
const AccountPage = lazy(() =>
  import("@/pages/account/account-page").then((m) => ({
    default: m.Component,
  })),
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        lazy: () => import("@/pages/home/ui/home-page"),
      },
      {
        path: ROUTES.ONBOARDING,
        element: (
          <ProtectedRoute>
            <RegisterPage />
          </ProtectedRoute>
        ),
      },
      { path: ROUTES.REGISTER_CHECK_EMAIL, element: <CheckEmailPage /> },
      { path: ROUTES.REGISTER_VERIFY_EMAIL, element: <VerifyEmailPage /> },
      {
        path: ROUTES.REGISTER_VERIFY_EMAIL_FALLBACK,
        element: <VerifyEmailPage />,
      },
      {
        path: ROUTES.RESET_PASSWORD_CONFIRM,
        element: <ResetPasswordConfirmPage />,
      },
      {
        path: ROUTES.PROJECTS,
        element: <CompetitionsPage />,
      },
      {
        path: "projects/:id",
        element: <CompetitionDetails />,
      },
      {
        path: ROUTES.TEAMS,
        element: <TeamsPage />,
      },
      {
        path: "teams/:id",
        element: <TeamDetails />,
      },
      {
        path: ROUTES.ABOUT,
        lazy: () => import("@/pages/about/about-page"),
      },
      {
        path: ROUTES.HELP,
        lazy: () => import("@/pages/help/help-page"),
      },
      {
        path: ROUTES.DOCUMENTS,
        lazy: () => import("@/pages/documents/documents-page"),
      },
      {
        path: ROUTES.PROFILE,
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.SETTINGS,
        element: (
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.ACCOUNT,
        element: (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/social-login",
        lazy: () => import("@/pages/social-login/social-login"),
      },
      {
        path: ROUTES.FORBIDDEN,
        lazy: () => import("@/pages/error-pages/page-403"),
      },
      {
        path: ROUTES.NOT_FOUND,
        lazy: () => import("@/pages/error-pages/page-404"),
      },
      {
        path: ROUTES.SERVER_ERROR,
        lazy: () => import("@/pages/error-pages/page-500"),
      },
      {
        path: "/auth/callback",
        lazy: () => import("@/pages/oauth-callback/oauth-callback"),
      },
      {
        path: "*",
        lazy: () => import("@/pages/error-pages/page-404"),
      },
    ],
  },
]);
