import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useQueryClient } from "@tanstack/react-query";

import { TEAMS_QUERY_KEY } from "@/entities/team";
import { apiClient } from "@/shared/api";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  Modal,
  ModalBody,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/shared/ui/modal/modal";

type TeamModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type Region = {
  id: number;
  name: string;
};

type City = {
  id: number;
  name: string;
  region: string;
};

type AgeGroup = {
  id: number;
  birth_year: number;
};

type UserOrganization = {
  id: number;
  short_name: string;
  full_name: string;
  address: string;
  city_id: number;
  city: string;
  region: string;
};

type StaffMember = {
  id: number;
  last_name: string;
  first_name: string;
  middle_name: string | null;
  full_name: string;
  email: string;
  phone: string;
  role: "representative" | "coach";
};

type TeamFormState = {
  name: string;
  gender: string;
  ageGroupId: string;
  regionId: string;
  cityId: string;
  coachId: string;
  organizationId: string;
};

type OrganizationDraft = {
  shortName: string;
  fullName: string;
  address: string;
};

type CoachDraft = {
  lastName: string;
  firstName: string;
  middleName: string;
  email: string;
  phone: string;
};

const STEPS = [
  "Основное",
  "Тренер",
  "Организация",
  "Подтверждение",
] as const;

const GENDER_OPTIONS = ["Юноши", "Девушки", "Мужчины", "Женщины"] as const;
const ADULT_GENDERS = new Set(["Мужчины", "Женщины"]);

const INITIAL_FORM: TeamFormState = {
  name: "",
  gender: "",
  ageGroupId: "",
  regionId: "",
  cityId: "",
  coachId: "",
  organizationId: "",
};

const INITIAL_ORGANIZATION_DRAFT: OrganizationDraft = {
  shortName: "",
  fullName: "",
  address: "",
};

const INITIAL_COACH_DRAFT: CoachDraft = {
  lastName: "",
  firstName: "",
  middleName: "",
  email: "",
  phone: "",
};

function getSelectValue(value: string): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatOptionLabel(primary: string, secondary?: string): string {
  return secondary ? `${primary} — ${secondary}` : primary;
}

export function TeamModal({ open, onOpenChange }: TeamModalProps) {
  const queryClient = useQueryClient();

  const [step, setStep] = useState(0);

  const [form, setForm] = useState<TeamFormState>(INITIAL_FORM);
  const [organizationDraft, setOrganizationDraft] = useState<OrganizationDraft>(
    INITIAL_ORGANIZATION_DRAFT,
  );
  const [coachDraft, setCoachDraft] = useState<CoachDraft>(INITIAL_COACH_DRAFT);

  const [regions, setRegions] = useState<Region[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([]);
  const [organizations, setOrganizations] = useState<UserOrganization[]>([]);
  const [coaches, setCoaches] = useState<StaffMember[]>([]);

  const [isLoadingRefs, setLoadingRefs] = useState(false);
  const [isSavingOrganization, setSavingOrganization] = useState(false);
  const [isSavingCoach, setSavingCoach] = useState(false);
  const [isCreatingTeam, setCreatingTeam] = useState(false);

  const isAdultGender = ADULT_GENDERS.has(form.gender);

  const selectedOrganization = useMemo(
    () =>
      organizations.find(
        (organization) => String(organization.id) === form.organizationId,
      ),
    [form.organizationId, organizations],
  );

  const selectedCoach = useMemo(
    () => coaches.find((coach) => String(coach.id) === form.coachId),
    [coaches, form.coachId],
  );

  const selectedAgeGroup = useMemo(
    () => ageGroups.find((ageGroup) => String(ageGroup.id) === form.ageGroupId),
    [ageGroups, form.ageGroupId],
  );

  const isOrganizationFormDisabled = Boolean(form.organizationId);
  const isCoachFormDisabled = Boolean(form.coachId);

  useEffect(() => {
    if (!open) {
      return;
    }

    setLoadingRefs(true);

    Promise.allSettled([
      apiClient.get<{ regions: Region[] }>("/handbook/regions"),
      apiClient.get<{ ages: AgeGroup[] }>("/handbook/age-groups"),
      apiClient.get<{ organizations: UserOrganization[] }>(
        "/handbook/my-organizations",
      ),
      apiClient.get<{ staff: StaffMember[] }>("/handbook/staff", {
        params: { role: "coach" },
      }),
    ])
      .then(
        ([
          regionsResult,
          ageGroupsResult,
          organizationsResult,
          coachesResult,
        ]) => {
          if (regionsResult.status === "fulfilled") {
            setRegions(regionsResult.value.data.regions ?? []);
          }
          if (ageGroupsResult.status === "fulfilled") {
            setAgeGroups(ageGroupsResult.value.data.ages ?? []);
          }
          if (organizationsResult.status === "fulfilled") {
            setOrganizations(
              organizationsResult.value.data.organizations ?? [],
            );
          }
          if (coachesResult.status === "fulfilled") {
            setCoaches(coachesResult.value.data.staff ?? []);
          }
        },
      )
      .finally(() => setLoadingRefs(false));
  }, [open]);

  useEffect(() => {
    if (!form.regionId) {
      setCities([]);
      setForm((current) => ({ ...current, cityId: "" }));
      return;
    }

    apiClient
      .get<{ cities: City[] }>("/handbook/cities", {
        params: {
          region_id: form.regionId,
        },
      })
      .then((response) => setCities(response.data.cities));
  }, [form.regionId]);

  const updateForm = <K extends keyof TeamFormState>(
    key: K,
    value: TeamFormState[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateOrganizationDraft = <K extends keyof OrganizationDraft>(
    key: K,
    value: OrganizationDraft[K],
  ) => {
    setOrganizationDraft((current) => ({ ...current, [key]: value }));
  };

  const updateCoachDraft = <K extends keyof CoachDraft>(
    key: K,
    value: CoachDraft[K],
  ) => {
    setCoachDraft((current) => ({ ...current, [key]: value }));
  };

  const resetModal = () => {
    setStep(0);
    setForm(INITIAL_FORM);
    setOrganizationDraft(INITIAL_ORGANIZATION_DRAFT);
    setCoachDraft(INITIAL_COACH_DRAFT);
    setCities([]);
    setCoaches([]);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetModal();
    }

    onOpenChange(nextOpen);
  };

  const canGoNext = (() => {
    if (step === 0) {
      const hasValidAge = isAdultGender || Boolean(form.ageGroupId);
      return Boolean(form.name.trim() && form.gender && hasValidAge);
    }

    if (step === 1) {
      return Boolean(form.coachId);
    }

    if (step === 2) {
      return Boolean(form.organizationId);
    }

    return true;
  })();

  const goNext = () => {
    if (!canGoNext) {
      return;
    }

    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setStep((current) => Math.max(current - 1, 0));
  };

  const handleCreateNewOrganization = () => {
    updateForm("organizationId", "");
  };

  const handleCreateNewCoach = () => {
    updateForm("coachId", "");
  };
  const saveCoach = async () => {
    if (
      !coachDraft.lastName.trim() ||
      !coachDraft.firstName.trim() ||
      !coachDraft.email.trim() ||
      !coachDraft.phone.trim()
    ) {
      return;
    }

    setSavingCoach(true);

    try {
      const { data } = await apiClient.post<StaffMember>("/handbook/staff", {
        last_name: coachDraft.lastName.trim(),
        first_name: coachDraft.firstName.trim(),
        middle_name: coachDraft.middleName.trim() || null,
        email: coachDraft.email.trim(),
        phone: coachDraft.phone.trim(),
        role: "coach",
      });

      setCoaches((current) => [...current, data]);
      updateForm("coachId", String(data.id));
      setCoachDraft(INITIAL_COACH_DRAFT);
    } finally {
      setSavingCoach(false);
    }
  };

  const saveOrganization = async () => {
    const cityId = getSelectValue(form.cityId);
    const representativeId = getSelectValue(form.coachId);

    if (
      !cityId ||
      !representativeId ||
      !organizationDraft.shortName.trim() ||
      !organizationDraft.fullName.trim() ||
      !organizationDraft.address.trim()
    ) {
      return;
    }

    setSavingOrganization(true);

    try {
      const { data } = await apiClient.post<UserOrganization>(
        "/handbook/organizations",
        {
          short_name: organizationDraft.shortName.trim(),
          full_name: organizationDraft.fullName.trim(),
          address: organizationDraft.address.trim(),
          city_id: cityId,
          representative_id: representativeId,
        },
      );

      setOrganizations((current) => [...current, data]);
      updateForm("organizationId", String(data.id));
      setOrganizationDraft(INITIAL_ORGANIZATION_DRAFT);
    } finally {
      setSavingOrganization(false);
    }
  };

  const handleCreateTeam = async () => {
    const ageGroupId = isAdultGender ? null : getSelectValue(form.ageGroupId);
    const organizationId = getSelectValue(form.organizationId);
    const coachId = getSelectValue(form.coachId);

    if (
      !form.name.trim() ||
      !form.gender ||
      (!isAdultGender && !ageGroupId) ||
      !organizationId ||
      !coachId
    ) {
      return;
    }

    setCreatingTeam(true);

    try {
      await apiClient.post("/teams/", {
        name: form.name.trim(),
        gender: form.gender,
        age_group_id: ageGroupId,
        coach_id: coachId,
        organization_id: organizationId,
      });

      await queryClient.invalidateQueries({
        queryKey: [TEAMS_QUERY_KEY],
      });

      resetModal();
      onOpenChange(false);
    } finally {
      setCreatingTeam(false);
    }
  };

  const renderStep = () => {
    if (isLoadingRefs) {
      return (
        <div className="flex justify-center py-12">
          <Icon
            icon="ph:spinner"
            className="size-8 animate-spin text-muted-foreground"
          />
        </div>
      );
    }

    if (step === 0) {
      return (
        <div className="flex flex-col gap-5">
          <Input
            label="Название команды"
            placeholder="СШОР №1 - 2010"
            value={form.name}
            onChange={(event) => updateForm("name", event.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-[16px] font-medium">Пол</span>
              <select
                className="h-12 rounded-lg border border-input bg-background px-4"
                value={form.gender}
                onChange={(event) => {
                  const nextGender = event.target.value;
                  const nextIsAdult = ADULT_GENDERS.has(nextGender);
                  setForm((current) => ({
                    ...current,
                    gender: nextGender,
                    ageGroupId: nextIsAdult ? "" : current.ageGroupId,
                  }));
                }}
              >
                <option value="">Выберите пол</option>
                {GENDER_OPTIONS.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-[16px] font-medium">
                Возрастная группа
              </span>
              <select
                className="h-12 rounded-lg border border-input bg-background px-4 disabled:opacity-50"
                value={form.ageGroupId}
                disabled={isAdultGender}
                onChange={(event) =>
                  updateForm("ageGroupId", event.target.value)
                }
              >
                <option value="">
                  {isAdultGender
                    ? "Без возрастного ограничения"
                    : "Выберите возраст"}
                </option>
                {ageGroups.map((ageGroup) => (
                  <option key={ageGroup.id} value={ageGroup.id}>
                    {ageGroup.birth_year} год рождения
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      );
    }

    if (step === 1) {
      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[16px] font-medium">Тренер команды</span>
              {form.coachId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCreateNewCoach}
                >
                  Создать нового
                </Button>
              )}
            </div>

            <select
              className="h-12 rounded-lg border border-input bg-background px-4"
              value={form.coachId}
              onChange={(event) => updateForm("coachId", event.target.value)}
            >
              <option value="">Создать нового тренера</option>
              {coaches.map((coach) => (
                <option key={coach.id} value={coach.id}>
                  {formatOptionLabel(coach.full_name, coach.phone)}
                </option>
              ))}
            </select>
          </div>

          <fieldset
            disabled={isCoachFormDisabled}
            className="flex flex-col gap-4 rounded-xl border border-border p-4 disabled:opacity-50"
          >
            <h3 className="text-[16px] font-semibold">Новый тренер</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input
                label="Фамилия"
                placeholder="Петров"
                value={coachDraft.lastName}
                onChange={(event) =>
                  updateCoachDraft("lastName", event.target.value)
                }
              />

              <Input
                label="Имя"
                placeholder="Пётр"
                value={coachDraft.firstName}
                onChange={(event) =>
                  updateCoachDraft("firstName", event.target.value)
                }
              />

              <Input
                label="Отчество"
                placeholder="Петрович"
                value={coachDraft.middleName}
                onChange={(event) =>
                  updateCoachDraft("middleName", event.target.value)
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Email"
                type="email"
                placeholder="coach@example.ru"
                value={coachDraft.email}
                onChange={(event) =>
                  updateCoachDraft("email", event.target.value)
                }
              />

              <Input
                label="Телефон"
                placeholder="+79991234567"
                value={coachDraft.phone}
                onChange={(event) =>
                  updateCoachDraft("phone", event.target.value)
                }
              />
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={
                isCoachFormDisabled ||
                isSavingCoach ||
                !coachDraft.lastName.trim() ||
                !coachDraft.firstName.trim() ||
                !coachDraft.email.trim() ||
                !coachDraft.phone.trim()
              }
              onClick={saveCoach}
            >
              {isSavingCoach ? "Сохранение..." : "Сохранить тренера"}
            </Button>
          </fieldset>
        </div>
      );
    }

    if (step === 2) {
      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[16px] font-medium">Организация</span>
              {form.organizationId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCreateNewOrganization}
                >
                  Создать новую
                </Button>
              )}
            </div>

            <select
              className="h-12 rounded-lg border border-input bg-background px-4"
              value={form.organizationId}
              onChange={(event) =>
                updateForm("organizationId", event.target.value)
              }
            >
              <option value="">Создать новую организацию</option>
              {organizations.map((organization) => (
                <option key={organization.id} value={organization.id}>
                  {formatOptionLabel(
                    organization.short_name,
                    organization.city,
                  )}
                </option>
              ))}
            </select>
          </div>

          <fieldset
            disabled={isOrganizationFormDisabled}
            className="flex flex-col gap-4 rounded-xl border border-border p-4 disabled:opacity-50"
          >
            <h3 className="text-[16px] font-semibold">Новая организация</h3>

            <Input
              label="Краткое название"
              placeholder="СШОР №1"
              value={organizationDraft.shortName}
              onChange={(event) =>
                updateOrganizationDraft("shortName", event.target.value)
              }
            />

            <Input
              label="Полное название"
              placeholder="Спортивная школа олимпийского резерва №1"
              value={organizationDraft.fullName}
              onChange={(event) =>
                updateOrganizationDraft("fullName", event.target.value)
              }
            />

            <Input
              label="Адрес"
              placeholder="ул. Спортивная, д. 1"
              value={organizationDraft.address}
              onChange={(event) =>
                updateOrganizationDraft("address", event.target.value)
              }
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-[16px] font-medium">Регион</span>
                <select
                  className="h-12 rounded-lg border border-input bg-background px-4"
                  value={form.regionId}
                  onChange={(event) => updateForm("regionId", event.target.value)}
                >
                  <option value="">Выберите регион</option>
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-[16px] font-medium">Город</span>
                <select
                  className="h-12 rounded-lg border border-input bg-background px-4"
                  value={form.cityId}
                  onChange={(event) => updateForm("cityId", event.target.value)}
                  disabled={!form.regionId}
                >
                  <option value="">Выберите город</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={
                isOrganizationFormDisabled ||
                isSavingOrganization ||
                !organizationDraft.shortName.trim() ||
                !organizationDraft.fullName.trim() ||
                !organizationDraft.address.trim() ||
                !form.cityId
              }
              onClick={saveOrganization}
            >
              {isSavingOrganization
                ? "Сохранение..."
                : "Сохранить организацию"}
            </Button>
          </fieldset>
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-border p-5 text-[15px]">
        <h3 className="text-[18px] font-semibold">Проверьте данные команды</h3>

        <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Название команды</dt>
            <dd className="font-semibold">{form.name}</dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Пол</dt>
            <dd className="font-semibold">{form.gender}</dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Возрастная группа</dt>
            <dd className="font-semibold">
              {isAdultGender
                ? "Без возрастного ограничения"
                : selectedAgeGroup
                  ? `${selectedAgeGroup.birth_year} год рождения`
                  : ""}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Город</dt>
            <dd className="font-semibold">
              {selectedOrganization
                ? [selectedOrganization.region, selectedOrganization.city]
                    .filter(Boolean)
                    .join(", ")
                : ""}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Организация</dt>
            <dd className="font-semibold">
              {selectedOrganization?.short_name}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Тренер</dt>
            <dd className="font-semibold">{selectedCoach?.full_name ?? ""}</dd>
          </div>
        </dl>
      </div>
    );
  };

  return (
    <Modal open={open} onOpenChange={handleOpenChange} className="max-w-3xl p-8">
      <ModalHeader>
        <ModalTitle>Создание команды</ModalTitle>
        <ModalDescription>
          Шаг {step + 1} из {STEPS.length}: {STEPS[step]}
        </ModalDescription>
      </ModalHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        {STEPS.map((stepTitle, index) => (
          <div
            key={stepTitle}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              index === step
                ? "bg-primary text-primary-foreground"
                : index < step
                  ? "bg-primary/15 text-foreground"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {index + 1}. {stepTitle}
          </div>
        ))}
      </div>

      <ModalBody>{renderStep()}</ModalBody>

      <ModalFooter className="justify-between">
        <Button
          type="button"
          variant="outline"
          disabled={step === 0 || isCreatingTeam}
          onClick={goBack}
        >
          Назад
        </Button>

        {step < STEPS.length - 1 ? (
          <Button type="button" disabled={!canGoNext} onClick={goNext}>
            Далее
          </Button>
        ) : (
          <Button
            type="button"
            disabled={isCreatingTeam}
            onClick={handleCreateTeam}
          >
            {isCreatingTeam ? "Создание..." : "Создать команду"}
          </Button>
        )}
      </ModalFooter>
    </Modal>
  );
}
