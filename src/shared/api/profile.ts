import { apiClient } from "./index";

export type ProjectsRelation = "employer" | "worker";

export type ProfileSkillItem = {
  skill_id: string;
  name: string;
};

export type ProfileSpecializationItem = {
  spec_id: string;
  name: string;
};

export type ProfileWorkFormatItem = {
  format_id: string;
  name: string;
};

export type ProfileExperienceItem = {
  pk: string;
  company: string;
  position: string;
  responsibilities: string;
  start_date: string;
  end_date: string | null;
};

export type ProfileOrganizationItem = {
  id: number;
  short_name: string;
};

type BackendCurrentUserProfile = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  second_name: string | null;
  phone_number: string | null;
  is_active: boolean;
  is_blocked: boolean;
  is_onboarded: boolean;
  is_terms_agreed: boolean;
  sport_organizations?: ProfileOrganizationItem[];
};

export type CurrentUserProfile = {
  pk: string;
  id: string;
  onboarding_completed: boolean;
  email: string;
  first_name: string;
  last_name: string;
  second_name: string;
  role: ProjectsRelation;
  projects_relation: ProjectsRelation;
  phone_number: string;
  organization: string;
  sport_organizations: ProfileOrganizationItem[];
  additional_contact: string;
  country: string;
  city: string;
  soft_skills: string;
  about_me: string;
  avatar_url: string;
  skills: ProfileSkillItem[];
  specializations: ProfileSpecializationItem[];
  workformats: ProfileWorkFormatItem[];
  experiences: ProfileExperienceItem[];
  rating: number;
  last_login: string | null;
  is_active: boolean;
  is_blocked: boolean;
  is_onboarded: boolean;
  is_terms_agreed: boolean;
};

export type OnboardingPrefill = {
  name: string;
  surname: string;
  email: string;
  avatarUrl?: string;
};

export type ProfileUpdateRequest = {
  first_name?: string | null;
  last_name?: string | null;
  second_name?: string | null;
  phone_number?: string | null;
};

export type ExperienceCreateRequest = {
  company: string;
  position: string;
  responsibilities: string;
  start_date: string;
  end_date: string | null;
};

export type ExperienceUpdateRequest = ExperienceCreateRequest;

type ApiObject = Record<string, unknown>;

function isFilledText(value: string | undefined | null): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function formatOrganizations(
  organizations: ProfileOrganizationItem[],
): string {
  return organizations
    .map((organization) => organization.short_name)
    .filter(Boolean)
    .join(", ");
}

function mapBackendProfileToCurrentUserProfile(
  profile: BackendCurrentUserProfile,
): CurrentUserProfile {
  const sportOrganizations = profile.sport_organizations ?? [];

  return {
    pk: profile.id,
    id: profile.id,
    onboarding_completed: profile.is_onboarded,
    email: profile.email,
    first_name: profile.first_name ?? "",
    last_name: profile.last_name ?? "",
    second_name: profile.second_name ?? "",
    role: "worker",
    projects_relation: "worker",
    phone_number: profile.phone_number ?? "",
    organization: formatOrganizations(sportOrganizations),
    sport_organizations: sportOrganizations,
    additional_contact: "",
    country: "",
    city: "",
    soft_skills: "",
    about_me: "",
    avatar_url: "",
    skills: [],
    specializations: [],
    workformats: [],
    experiences: [],
    rating: 0,
    last_login: null,
    is_active: profile.is_active,
    is_blocked: profile.is_blocked,
    is_onboarded: profile.is_onboarded,
    is_terms_agreed: profile.is_terms_agreed,
  };
}

export async function getCurrentUserProfile(): Promise<CurrentUserProfile> {
  const { data } = await apiClient.get<BackendCurrentUserProfile>("/profile/me");
  return mapBackendProfileToCurrentUserProfile(data);
}

export function buildOnboardingPrefill(
  profile: Pick<
    CurrentUserProfile,
    "first_name" | "last_name" | "email" | "avatar_url"
  >,
): OnboardingPrefill {
  return {
    name: profile.first_name,
    surname: profile.last_name,
    email: profile.email,
    avatarUrl: profile.avatar_url,
  };
}

export function needsOnboarding(
  profile: Pick<
    CurrentUserProfile,
    | "country"
    | "city"
    | "soft_skills"
    | "about_me"
    | "skills"
    | "specializations"
    | "workformats"
    | "experiences"
    | "is_onboarded"
  >,
): boolean {
  if (profile.is_onboarded) {
    return false;
  }

  const hasCoreProfile = [
    isFilledText(profile.country),
    isFilledText(profile.city),
    isFilledText(profile.soft_skills),
    isFilledText(profile.about_me),
    profile.skills.length > 0,
    profile.specializations.length > 0,
    profile.workformats.length > 0,
    profile.experiences.length > 0,
  ].every(Boolean);

  return !hasCoreProfile;
}

export async function updateCurrentUserProfile(
  payload: ProfileUpdateRequest,
): Promise<CurrentUserProfile> {
  const { data } = await apiClient.patch<BackendCurrentUserProfile>(
    "/profile/me",
    payload,
  );
  return mapBackendProfileToCurrentUserProfile(data);
}

export async function createExperience(payload: ExperienceCreateRequest) {
  const { data } = await apiClient.post<ApiObject>(
    "/user/profile/me/experience/",
    payload,
  );
  return data;
}

export async function updateExperience(
  id: string,
  payload: ExperienceUpdateRequest,
) {
  const { data } = await apiClient.put<ApiObject>(
    `/user/profile/me/experience/${id}/`,
    payload,
  );
  return data;
}

export async function deleteExperience(id: string): Promise<void> {
  await apiClient.delete(`/user/profile/me/experience/${id}/`);
}

export async function uploadCurrentUserAvatar(_file: File): Promise<string> {
  return "";
}

export async function deleteCurrentUserAvatar(): Promise<void> {
  return Promise.resolve();
}
