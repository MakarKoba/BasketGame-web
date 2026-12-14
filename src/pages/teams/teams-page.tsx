import { Icon } from "@iconify/react";
import { useEffect, useState } from "react";

import { TeamModal } from "@/features/team-modal";
import type { TeamFilters, TeamSort, TeamTab } from "@/entities/team";
import { apiClient } from "@/shared/api";
import { useIsAuthed } from "@/shared/lib/auth";
import { Button } from "@/shared/ui/button";
import { PageContainer } from "@/shared/ui/page-container";
import { Search } from "@/widgets/search";

import { useTeamsPage } from "./model/use-teams-page";
import { TeamsList } from "./ui/teams-list";

type Region = {
  id: number;
  name: string;
};

type City = {
  id: number;
  name: string;
  region: string;
};

type SelectOption = {
  value: string;
  label: string;
};

type AgeGroup = {
  id: number;
  birth_year: number;
};

const TABS: Array<{ value: TeamTab; label: string }> = [
  { value: "all", label: "Все команды" },
  { value: "invites", label: "Приглашения" },
  { value: "my", label: "Мои команды" },
];

const INITIAL_FILTERS: TeamFilters = {
  gender: "",
  ageGroup: "",
  region: "",
  city: "",
};

const GENDER_OPTIONS: SelectOption[] = [
  { value: "Юноши", label: "Юноши" },
  { value: "Девушки", label: "Девушки" },
  { value: "Мужчины", label: "Мужчины" },
  { value: "Женщины", label: "Женщины" },
];

const SORT_OPTIONS: Array<{ value: TeamSort; label: string }> = [
  { value: "date", label: "По дате" },
  { value: "birth_year_asc", label: "По году рождения (возр.)" },
  { value: "birth_year_desc", label: "По году рождения (убыв.)" },
];

function FilterSelect({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[16px] font-semibold">{title}</span>

      <select
        className="h-10 rounded-lg border border-input bg-background px-3 text-[14px]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Все</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function TeamsPage() {
  const isAuthed = useIsAuthed();

  const [activeTab, setActiveTab] = useState<TeamTab>("all");
  const [sort, setSort] = useState<TeamSort>("date");
  const [filters, setFilters] = useState<TeamFilters>(INITIAL_FILTERS);

  const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState("");

  const {
    search,
    setSearch,
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
  } = useTeamsPage();

  useEffect(() => {
    apiClient
      .get<{ regions: Region[] }>("/handbook/regions")
      .then((response) => setRegions(response.data.regions));
  }, []);

  useEffect(() => {
    apiClient
      .get<{ ages: AgeGroup[] }>("/handbook/age-groups")
      .then((response) => setAgeGroups(response.data.ages));
  }, []);

  useEffect(() => {
    if (!selectedRegionId) {
      setCities([]);
      setFilters((current) => ({
        ...current,
        region: "",
        city: "",
      }));
      return;
    }

    const selectedRegion = regions.find(
      (region) => String(region.id) === selectedRegionId,
    );

    setFilters((current) => ({
      ...current,
      region: selectedRegion?.name ?? "",
      city: "",
    }));

    apiClient
      .get<{ cities: City[] }>("/handbook/cities", {
        params: {
          region_id: selectedRegionId,
        },
      })
      .then((response) => setCities(response.data.cities));
  }, [regions, selectedRegionId]);

  const updateFilters = <K extends keyof TeamFilters>(
    key: K,
    value: TeamFilters[K],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const resetFilters = () => {
    setSelectedRegionId("");
    setCities([]);
    setFilters(INITIAL_FILTERS);
  };

  const ageGroupOptions: SelectOption[] = ageGroups.map((group) => ({
    value: String(group.birth_year),
    label: `${group.birth_year} год рождения`,
  }));

  const emptyState = (() => {
    if (activeTab === "invites") {
      return {
        title: "Приглашений пока нет",
        description:
          "Когда организаторы турниров пригласят ваши команды, приглашения появятся здесь.",
      };
    }

    if (activeTab === "my") {
      return {
        title: "У вас пока нет команд",
        description:
          "Создайте первую команду, чтобы подавать заявки на участие в турнирах.",
      };
    }

    return {
      title: "Команды не найдены",
      description: "Попробуйте изменить поисковый запрос или фильтры.",
    };
  })();

  const isGuestRestrictedTab = !isAuthed && activeTab !== "all";

  return (
    <PageContainer className="py-8">
      <Search onSearch={setSearch} placeholder="Поиск команд" />

      <div className="md:flex md:items-start md:gap-5">
        <aside className="mb-6 flex flex-col gap-6 rounded-xl border border-border p-4 md:mb-0 md:w-[260px] md:shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold">Фильтры</h2>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
            >
              Сбросить
            </Button>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-[16px] font-semibold">Регион</span>

            <select
              className="h-10 rounded-lg border border-input bg-background px-3 text-[14px]"
              value={selectedRegionId}
              onChange={(event) => setSelectedRegionId(event.target.value)}
            >
              <option value="">Все регионы</option>

              {regions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[16px] font-semibold">Город</span>

            <select
              className="h-10 rounded-lg border border-input bg-background px-3 text-[14px]"
              value={filters.city}
              disabled={!selectedRegionId}
              onChange={(event) => updateFilters("city", event.target.value)}
            >
              <option value="">
                {selectedRegionId ? "Все города" : "Сначала выберите регион"}
              </option>

              {cities.map((city) => (
                <option key={city.id} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>
          </label>

          <FilterSelect
            title="Пол"
            options={GENDER_OPTIONS}
            value={filters.gender}
            onChange={(value) => updateFilters("gender", value)}
          />

          <FilterSelect
            title="Возрастная группа"
            options={ageGroupOptions}
            value={filters.ageGroup}
            onChange={(value) => updateFilters("ageGroup", value)}
          />
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-4">
              {TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={`cursor-pointer pb-2 text-[18px] leading-[150%] ${
                    activeTab === tab.value
                      ? "border-b border-primary text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
              <label className="flex items-center gap-2 text-[14px] text-muted-foreground">
                <span className="whitespace-nowrap">Сортировка</span>

                <select
                  className="h-10 rounded-lg border border-input bg-background px-3 text-[14px] text-foreground"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as TeamSort)}
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              {isAuthed && (
                <>
                  <Button
                    variant="ghost"
                    type="button"
                    className="hidden h-auto shrink-0 p-0 text-[18px] font-semibold md:flex"
                    onClick={openCreateModal}
                  >
                    Создать команду
                    <Icon icon="ph:plus-circle" />
                  </Button>

                  <Button
                    variant="ghost"
                    type="button"
                    size="icon"
                    className="shrink-0 md:hidden"
                    aria-label="Создать команду"
                    onClick={openCreateModal}
                  >
                    <Icon icon="ph:plus-circle" />
                  </Button>
                </>
              )}
            </div>
          </div>

          {isGuestRestrictedTab ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border p-12 text-center">
              <h3 className="text-[18px] font-semibold">{emptyState.title}</h3>
              <p className="max-w-md text-sm text-muted-foreground">
                {emptyState.description}
              </p>
            </div>
          ) : (
            <TeamsList
              search={search}
              tab={activeTab}
              filters={filters}
              teamSort={sort}
              emptyTitle={emptyState.title}
              emptyDescription={emptyState.description}
            />
          )}
        </div>
      </div>

      <TeamModal
        open={isCreateModalOpen}
        onOpenChange={(open) => !open && closeCreateModal()}
      />
    </PageContainer>
  );
}

export const Component = TeamsPage;
