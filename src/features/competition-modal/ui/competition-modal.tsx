import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useQueryClient } from "@tanstack/react-query";

import { COMPETITIONS_QUERY_KEY } from "@/entities/competition/api/use-competitions";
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

type CompetitionModalProps = {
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

type UserSportHall = {
  id: number;
  name: string;
  address: string;
  city_id: number;
  city: string;
  region: string;
};

type CompetitionFormState = {
  title: string;
  shortTitle: string;
  description: string;
  gender: string;
  ageGroupId: string;
  level: string;
  regionId: string;
  cityId: string;
  startAt: string;
  endAt: string;
  teamsCount: string;
  organizationId: string;
  representativeId: string;
  sportHallId: string;
};

type OrganizationDraft = {
  shortName: string;
  fullName: string;
  address: string;
};

type RepresentativeDraft = {
  lastName: string;
  firstName: string;
  middleName: string;
  email: string;
  phone: string;
};

type SportHallDraft = {
  name: string;
  address: string;
};

const STEPS = [
  "Основное",
  "Сроки",
  "Представитель",
  "Организация",
  "Зал",
  "Подтверждение",
] as const;

const GENDER_OPTIONS = ["Юноши", "Девушки", "Мужчины", "Женщины"] as const;
const LEVEL_OPTIONS = ["Начальный", "Средний", "Высокий"] as const;

const INITIAL_FORM: CompetitionFormState = {
  title: "",
  shortTitle: "",
  description: "",
  gender: "",
  ageGroupId: "",
  level: "",
  regionId: "",
  cityId: "",
  startAt: "",
  endAt: "",
  teamsCount: "",
  organizationId: "",
  representativeId: "",
  sportHallId: "",
};

const INITIAL_ORGANIZATION_DRAFT: OrganizationDraft = {
  shortName: "",
  fullName: "",
  address: "",
};

const INITIAL_REPRESENTATIVE_DRAFT: RepresentativeDraft = {
  lastName: "",
  firstName: "",
  middleName: "",
  email: "",
  phone: "",
};

const INITIAL_SPORT_HALL_DRAFT: SportHallDraft = {
  name: "",
  address: "",
};

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function getSelectValue(value: string): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatOptionLabel(primary: string, secondary?: string): string {
  return secondary ? `${primary} — ${secondary}` : primary;
}

export function CompetitionModal({
  open,
  onOpenChange,
}: CompetitionModalProps) {
  const queryClient = useQueryClient();

  const [step, setStep] = useState(0);

  const [form, setForm] = useState<CompetitionFormState>(INITIAL_FORM);
  const [organizationDraft, setOrganizationDraft] = useState<OrganizationDraft>(
    INITIAL_ORGANIZATION_DRAFT,
  );
  const [representativeDraft, setRepresentativeDraft] =
    useState<RepresentativeDraft>(INITIAL_REPRESENTATIVE_DRAFT);
  const [sportHallDraft, setSportHallDraft] = useState<SportHallDraft>(
    INITIAL_SPORT_HALL_DRAFT,
  );

  const [regions, setRegions] = useState<Region[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([]);
  const [organizations, setOrganizations] = useState<UserOrganization[]>([]);
  const [representatives, setRepresentatives] = useState<StaffMember[]>([]);
  const [sportHalls, setSportHalls] = useState<UserSportHall[]>([]);

  const [isLoadingRefs, setLoadingRefs] = useState(false);
  const [isLoadingRepresentatives, setLoadingRepresentatives] = useState(false);
  const [isSavingOrganization, setSavingOrganization] = useState(false);
  const [isSavingRepresentative, setSavingRepresentative] = useState(false);
  const [isSavingSportHall, setSavingSportHall] = useState(false);
  const [isCreatingCompetition, setCreatingCompetition] = useState(false);
  const selectedOrganization = useMemo(
    () =>
      organizations.find(
        (organization) => String(organization.id) === form.organizationId,
      ),
    [form.organizationId, organizations],
  );

  const selectedRepresentative = useMemo(
    () =>
      representatives.find(
        (rep) => String(rep.id) === form.representativeId,
      ),
    [form.representativeId, representatives],
  );

  const selectedSportHall = useMemo(
    () => sportHalls.find((hall) => String(hall.id) === form.sportHallId),
    [form.sportHallId, sportHalls],
  );

  const selectedAgeGroup = useMemo(
    () => ageGroups.find((ageGroup) => String(ageGroup.id) === form.ageGroupId),
    [ageGroups, form.ageGroupId],
  );

  const isAdultGender =
    form.gender === "Мужчины" || form.gender === "Женщины";

  const isOrganizationFormDisabled = Boolean(form.organizationId);
  const isRepresentativeFormDisabled = Boolean(form.representativeId);
  const isSportHallFormDisabled = Boolean(form.sportHallId);

  useEffect(() => {
    if (!open) {
      return;
    }

    setLoadingRefs(true);
    setLoadingRepresentatives(true);

    Promise.all([
      apiClient.get<{ regions: Region[] }>("/handbook/regions"),
      apiClient.get<{ ages: AgeGroup[] }>("/handbook/age-groups"),
      apiClient.get<{ organizations: UserOrganization[] }>(
        "/handbook/my-organizations",
      ),
      apiClient.get<{ staff: StaffMember[] }>("/handbook/staff", {
        params: { role: "representative" },
      }),
      apiClient.get<{ halls: UserSportHall[] }>("/handbook/my-sport-halls"),
    ])
      .then(
        ([
          regionsResponse,
          ageGroupsResponse,
          organizationsResponse,
          staffResponse,
          hallsResponse,
        ]) => {
          setRegions(regionsResponse.data.regions);
          setAgeGroups(ageGroupsResponse.data.ages);
          setOrganizations(organizationsResponse.data.organizations);
          setRepresentatives(staffResponse.data.staff);
          setSportHalls(hallsResponse.data.halls);
        },
      )
      .finally(() => {
        setLoadingRefs(false);
        setLoadingRepresentatives(false);
      });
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

  const updateForm = <K extends keyof CompetitionFormState>(
    key: K,
    value: CompetitionFormState[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateOrganizationDraft = <K extends keyof OrganizationDraft>(
    key: K,
    value: OrganizationDraft[K],
  ) => {
    setOrganizationDraft((current) => ({ ...current, [key]: value }));
  };

  const updateRepresentativeDraft = <K extends keyof RepresentativeDraft>(
    key: K,
    value: RepresentativeDraft[K],
  ) => {
    setRepresentativeDraft((current) => ({ ...current, [key]: value }));
  };

  const updateSportHallDraft = <K extends keyof SportHallDraft>(
    key: K,
    value: SportHallDraft[K],
  ) => {
    setSportHallDraft((current) => ({ ...current, [key]: value }));
  };

  const resetModal = () => {
    setStep(0);
    setForm(INITIAL_FORM);
    setOrganizationDraft(INITIAL_ORGANIZATION_DRAFT);
    setRepresentativeDraft(INITIAL_REPRESENTATIVE_DRAFT);
    setSportHallDraft(INITIAL_SPORT_HALL_DRAFT);
    setCities([]);
    setRepresentatives([]);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetModal();
    }

    onOpenChange(nextOpen);
  };

  const canGoNext = (() => {
    if (step === 0) {
      return Boolean(
        form.title &&
          form.shortTitle &&
          form.gender &&
          (isAdultGender || form.ageGroupId) &&
          form.level,
      );
    }

    if (step === 1) {
      return Boolean(form.startAt && form.endAt && form.teamsCount);
    }

    if (step === 2) {
      return Boolean(form.representativeId);
    }

    if (step === 3) {
      return Boolean(form.organizationId);
    }

    if (step === 4) {
      return Boolean(form.sportHallId);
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

  const handleCreateNewRepresentative = () => {
    updateForm("representativeId", "");
  };

  const handleCreateNewSportHall = () => {
    updateForm("sportHallId", "");
  };
  const saveRepresentative = async () => {
    if (
      !representativeDraft.lastName.trim() ||
      !representativeDraft.firstName.trim() ||
      !representativeDraft.email.trim() ||
      !representativeDraft.phone.trim()
    ) {
      return;
    }

    setSavingRepresentative(true);

    try {
      const { data } = await apiClient.post<StaffMember>("/handbook/staff", {
        last_name: representativeDraft.lastName.trim(),
        first_name: representativeDraft.firstName.trim(),
        middle_name: representativeDraft.middleName.trim() || null,
        email: representativeDraft.email.trim(),
        phone: representativeDraft.phone.trim(),
        role: "representative",
      });

      setRepresentatives((current) => [...current, data]);
      updateForm("representativeId", String(data.id));
      setRepresentativeDraft(INITIAL_REPRESENTATIVE_DRAFT);
    } finally {
      setSavingRepresentative(false);
    }
  };

  const saveOrganization = async () => {
    const cityId = getSelectValue(form.cityId);
    const representativeId = getSelectValue(form.representativeId);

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

  const saveSportHall = async () => {
    const cityId = getSelectValue(form.cityId);

    if (!cityId || !sportHallDraft.name.trim() || !sportHallDraft.address.trim()) {
      return;
    }

    setSavingSportHall(true);

    try {
      const { data } = await apiClient.post<UserSportHall>(
        "/handbook/sport-halls",
        {
          name: sportHallDraft.name.trim(),
          address: sportHallDraft.address.trim(),
          city_id: cityId,
        },
      );

      setSportHalls((current) => [...current, data]);
      updateForm("sportHallId", String(data.id));
      setSportHallDraft(INITIAL_SPORT_HALL_DRAFT);
    } finally {
      setSavingSportHall(false);
    }
  };

  const handleCreateCompetition = async () => {
    const ageGroupId = isAdultGender ? null : getSelectValue(form.ageGroupId);
    const organizationId = getSelectValue(form.organizationId);
    const representativeId = getSelectValue(form.representativeId);
    const sportHallId = getSelectValue(form.sportHallId);
    const teamsCount = Number(form.teamsCount);

    if (
      (!isAdultGender && !ageGroupId) ||
      !organizationId ||
      !representativeId ||
      !sportHallId ||
      !teamsCount
    ) {
      return;
    }

    setCreatingCompetition(true);

    try {
      await apiClient.post("/competition/", {
        title: form.title.trim(),
        short_title: form.shortTitle.trim(),
        additional_information: form.description.trim() || null,
        gender: form.gender,
        age_group_id: ageGroupId,
        level: form.level,
        start_at: form.startAt,
        end_at: form.endAt,
        teams_count: teamsCount,
        organization_id: organizationId,
        representative_id: representativeId,
        sport_hall_id: sportHallId,
        document_id: null,
        status: "public",
      });

      await queryClient.invalidateQueries({
        queryKey: [COMPETITIONS_QUERY_KEY],
      });

      resetModal();
      onOpenChange(false);
    } finally {
      setCreatingCompetition(false);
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
            label="Полное название турнира"
            placeholder="Открытый кубок по баскетболу..."
            value={form.title}
            onChange={(event) => updateForm("title", event.target.value)}
          />

          <Input
            label="Краткое название турнира"
            placeholder="Кубок весны 2026"
            value={form.shortTitle}
            onChange={(event) => updateForm("shortTitle", event.target.value)}
          />

          <label className="flex flex-col gap-2">
            <span className="text-[16px] font-medium">
              Дополнительная информация
            </span>
            <textarea
              className="min-h-24 rounded-lg border border-input bg-background px-4 py-3 text-[16px]"
              placeholder="Формат, регламент, условия участия, проживание..."
              value={form.description}
              onChange={(event) =>
                updateForm("description", event.target.value)
              }
            />
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-2">
              <span className="text-[16px] font-medium">Пол</span>
              <select
                className="h-12 rounded-lg border border-input bg-background px-4"
                value={form.gender}
                onChange={(event) => {
                  const nextGender = event.target.value;
                  const nextIsAdult =
                    nextGender === "Мужчины" || nextGender === "Женщины";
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
                className="h-12 rounded-lg border border-input bg-background px-4 disabled:text-muted-foreground"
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

            <label className="flex flex-col gap-2">
              <span className="text-[16px] font-medium">Уровень</span>
              <select
                className="h-12 rounded-lg border border-input bg-background px-4"
                value={form.level}
                onChange={(event) => updateForm("level", event.target.value)}
              >
                <option value="">Выберите уровень</option>
                {LEVEL_OPTIONS.map((level) => (
                  <option key={level} value={level}>
                    {level}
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
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Input
            label="Дата начала"
            type="date"
            min={todayIso()}
            value={form.startAt}
            onChange={(event) => updateForm("startAt", event.target.value)}
          />

          <Input
            label="Дата окончания"
            type="date"
            min={form.startAt || todayIso()}
            value={form.endAt}
            onChange={(event) => updateForm("endAt", event.target.value)}
          />

          <Input
            label="Количество команд"
            type="number"
            min={2}
            placeholder="8"
            value={form.teamsCount}
            onChange={(event) => updateForm("teamsCount", event.target.value)}
          />
        </div>
      );
    }

    if (step === 2) {
      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[16px] font-medium">
                Представитель турнира
              </span>
              {form.representativeId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCreateNewRepresentative}
                >
                  Создать нового
                </Button>
              )}
            </div>

            <select
              className="h-12 rounded-lg border border-input bg-background px-4"
              value={form.representativeId}
              disabled={isLoadingRepresentatives}
              onChange={(event) =>
                updateForm("representativeId", event.target.value)
              }
            >
              <option value="">
                {isLoadingRepresentatives
                  ? "Загрузка..."
                  : "Создать нового представителя"}
              </option>
              {representatives.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {formatOptionLabel(rep.full_name, rep.phone)}
                </option>
              ))}
            </select>
          </div>

          <fieldset
            disabled={isRepresentativeFormDisabled}
            className="flex flex-col gap-4 rounded-xl border border-border p-4 disabled:opacity-50"
          >
            <h3 className="text-[16px] font-semibold">Новый представитель</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input
                label="Фамилия"
                placeholder="Иванов"
                value={representativeDraft.lastName}
                onChange={(event) =>
                  updateRepresentativeDraft("lastName", event.target.value)
                }
              />

              <Input
                label="Имя"
                placeholder="Иван"
                value={representativeDraft.firstName}
                onChange={(event) =>
                  updateRepresentativeDraft("firstName", event.target.value)
                }
              />

              <Input
                label="Отчество"
                placeholder="Иванович"
                value={representativeDraft.middleName}
                onChange={(event) =>
                  updateRepresentativeDraft("middleName", event.target.value)
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Email"
                type="email"
                placeholder="rep@example.ru"
                value={representativeDraft.email}
                onChange={(event) =>
                  updateRepresentativeDraft("email", event.target.value)
                }
              />

              <Input
                label="Телефон"
                placeholder="+79991234567"
                value={representativeDraft.phone}
                onChange={(event) =>
                  updateRepresentativeDraft("phone", event.target.value)
                }
              />
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={
                isRepresentativeFormDisabled ||
                isSavingRepresentative ||
                !representativeDraft.lastName.trim() ||
                !representativeDraft.firstName.trim() ||
                !representativeDraft.email.trim() ||
                !representativeDraft.phone.trim()
              }
              onClick={saveRepresentative}
            >
              {isSavingRepresentative
                ? "Сохранение..."
                : "Сохранить представителя"}
            </Button>
          </fieldset>
        </div>
      );
    }

    if (step === 3) {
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
    if (step === 4) {
      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[16px] font-medium">Спортзал</span>
              {form.sportHallId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCreateNewSportHall}
                >
                  Создать новый
                </Button>
              )}
            </div>

            <select
              className="h-12 rounded-lg border border-input bg-background px-4"
              value={form.sportHallId}
              onChange={(event) =>
                updateForm("sportHallId", event.target.value)
              }
            >
              <option value="">Создать новый спортзал</option>
              {sportHalls.map((hall) => (
                <option key={hall.id} value={hall.id}>
                  {formatOptionLabel(hall.name, hall.city)}
                </option>
              ))}
            </select>
          </div>

          <fieldset
            disabled={isSportHallFormDisabled}
            className="flex flex-col gap-4 rounded-xl border border-border p-4 disabled:opacity-50"
          >
            <h3 className="text-[16px] font-semibold">Новый спортзал</h3>

            <Input
              label="Название"
              placeholder="ФОК Олимп"
              value={sportHallDraft.name}
              onChange={(event) =>
                updateSportHallDraft("name", event.target.value)
              }
            />

            <Input
              label="Адрес"
              placeholder="пр. Победы, д. 25"
              value={sportHallDraft.address}
              onChange={(event) =>
                updateSportHallDraft("address", event.target.value)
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
                isSportHallFormDisabled ||
                isSavingSportHall ||
                !sportHallDraft.name.trim() ||
                !sportHallDraft.address.trim() ||
                !form.cityId
              }
              onClick={saveSportHall}
            >
              {isSavingSportHall ? "Сохранение..." : "Сохранить спортзал"}
            </Button>
          </fieldset>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-4 rounded-xl border border-border p-5 text-[15px]">
        <h3 className="text-[18px] font-semibold">Проверьте данные турнира</h3>

        <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Полное название</dt>
            <dd className="font-semibold">{form.title}</dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Краткое название</dt>
            <dd className="font-semibold">{form.shortTitle}</dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Пол и уровень</dt>
            <dd className="font-semibold">
              {form.gender}, {form.level}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Возраст</dt>
            <dd className="font-semibold">
              {isAdultGender
                ? "Без возрастного ограничения"
                : selectedAgeGroup
                  ? `${selectedAgeGroup.birth_year} год рождения`
                  : ""}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Место проведения</dt>
            <dd className="font-semibold">
              {selectedSportHall
                ? [selectedSportHall.region, selectedSportHall.city]
                    .filter(Boolean)
                    .join(", ")
                : ""}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Даты проведения</dt>
            <dd className="font-semibold">
              {form.startAt} — {form.endAt}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Количество команд</dt>
            <dd className="font-semibold">{form.teamsCount}</dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Организация</dt>
            <dd className="font-semibold">
              {selectedOrganization?.short_name}
            </dd>
          </div>

          <div>
            <dt className="text-muted-foreground">Представитель</dt>
            <dd className="font-semibold">
              {selectedRepresentative?.full_name ?? ""}
            </dd>
          </div>

          <div className="md:col-span-2">
            <dt className="text-muted-foreground">Спортзал</dt>
            <dd className="font-semibold">
              {selectedSportHall
                ? `${selectedSportHall.name}, ${selectedSportHall.address}`
                : ""}
            </dd>
          </div>
        </dl>
      </div>
    );
  };

  return (
    <Modal open={open} onOpenChange={handleOpenChange} className="max-w-3xl p-8">
      <ModalHeader>
        <ModalTitle>Создание турнира</ModalTitle>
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
          disabled={step === 0 || isCreatingCompetition}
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
            disabled={isCreatingCompetition}
            onClick={handleCreateCompetition}
          >
            {isCreatingCompetition ? "Создание..." : "Создать турнир"}
          </Button>
        )}
      </ModalFooter>
    </Modal>
  );
}
