import { afterEach, describe, expect, it, vi } from "vitest";

const apiClient = vi.hoisted(() => ({
  delete: vi.fn(),
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
}));

vi.mock("./index", () => ({ apiClient }));

import {
  buildOnboardingPrefill,
  createExperience,
  deleteCurrentUserAvatar,
  deleteExperience,
  getCurrentUserProfile,
  needsOnboarding,
  updateCurrentUserProfile,
  updateExperience,
  uploadCurrentUserAvatar,
} from "./profile";

const backendProfile = {
  id: "1",
  first_name: "Ada",
  last_name: "Lovelace",
  second_name: null,
  email: "ada@example.com",
  phone_number: null,
  is_active: true,
  is_blocked: false,
  is_onboarded: false,
  is_terms_agreed: true,
};

const mappedProfile = {
  pk: "1",
  id: "1",
  onboarding_completed: false,
  email: "ada@example.com",
  first_name: "Ada",
  last_name: "Lovelace",
  second_name: "",
  role: "worker",
  projects_relation: "worker",
  phone_number: "",
  organization: "",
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
  is_active: true,
  is_blocked: false,
  is_onboarded: false,
  is_terms_agreed: true,
};

const completedProfile = {
  country: "Armenia",
  city: "Yerevan",
  soft_skills: "Communication",
  about_me: "Developer",
  skills: [{ skill_id: "1", name: "React" }],
  specializations: [{ spec_id: "1", name: "Frontend" }],
  workformats: [{ format_id: "1", name: "Remote" }],
  experiences: [
    {
      pk: "1",
      company: "KU",
      position: "Dev",
      responsibilities: "Code",
      start_date: "2024-01-01",
      end_date: null,
    },
  ],
  is_onboarded: false,
};

describe("profile API", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("reads, maps, and updates the current profile through the competition profile endpoint", async () => {
    // Init
    const update = {
      first_name: "Ada",
      last_name: "Byron",
      second_name: null,
      phone_number: "+79990000000",
    };
    apiClient.get.mockResolvedValue({ data: backendProfile });
    apiClient.patch.mockResolvedValue({
      data: {
        ...backendProfile,
        ...update,
      },
    });

    // Action
    const fetched = await getCurrentUserProfile();
    const prefill = buildOnboardingPrefill(fetched);
    const updated = await updateCurrentUserProfile(update);

    // Assert
    expect(fetched).toEqual(mappedProfile);
    expect(prefill).toEqual({
      name: "Ada",
      surname: "Lovelace",
      email: "ada@example.com",
      avatarUrl: "",
    });
    expect(updated).toEqual({
      ...mappedProfile,
      last_name: "Byron",
      phone_number: "+79990000000",
    });
    expect(apiClient.get).toHaveBeenCalledWith("/profile/me");
    expect(apiClient.patch).toHaveBeenCalledWith("/profile/me", update);
  });

  it("uses backend onboarding flag before checking legacy onboarding sections", () => {
    // Init
    const onboardedProfile = {
      ...completedProfile,
      country: "   ",
      is_onboarded: true,
    };
    const whitespaceProfile = { ...completedProfile, country: "   " };

    // Action
    const completeByBackendFlag = needsOnboarding(onboardedProfile);
    const incomplete = needsOnboarding(whitespaceProfile);

    // Assert
    expect(completeByBackendFlag).toBe(false);
    expect(incomplete).toBe(true);
  });

  it("keeps legacy experience endpoints and stubs avatar mutations until avatar backend is available", async () => {
    // Init
    const payload = {
      company: "KU",
      position: "Developer",
      responsibilities: "Code",
      start_date: "2024-01-01",
      end_date: null,
    };
    apiClient.post.mockResolvedValueOnce({ data: { pk: "new" } });
    apiClient.put.mockResolvedValue({ data: { pk: "experience-1" } });

    // Action
    const created = await createExperience(payload);
    const updated = await updateExperience("experience-1", payload);
    const avatarUrl = await uploadCurrentUserAvatar(
      new File(["image"], "avatar.png", { type: "image/png" }),
    );
    await deleteExperience("experience-1");
    await deleteCurrentUserAvatar();

    // Assert
    expect(created).toEqual({ pk: "new" });
    expect(updated).toEqual({ pk: "experience-1" });
    expect(avatarUrl).toBe("");
    expect(apiClient.post).toHaveBeenCalledWith(
      "/user/profile/me/experience/",
      payload,
    );
    expect(apiClient.put).toHaveBeenCalledWith(
      "/user/profile/me/experience/experience-1/",
      payload,
    );
    expect(apiClient.delete).toHaveBeenCalledWith(
      "/user/profile/me/experience/experience-1/",
    );
    expect(apiClient.post).toHaveBeenCalledTimes(1);
    expect(apiClient.delete).toHaveBeenCalledTimes(1);
  });
});