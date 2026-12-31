import { SourceType, VacancySourceAdapter, VacancySourceConfig } from "./types";
import { DpsaVacancyAdapter } from "./adapters/dpsa-adapter";
import { PublicJsonVacancyAdapter } from "./adapters/public-json-adapter";

const ADAPTERS: Partial<Record<SourceType, VacancySourceAdapter>> = {
  "API/RSS": new PublicJsonVacancyAdapter(),
  DPSA: new DpsaVacancyAdapter(),
};

export const DEFAULT_SA_SOURCES: VacancySourceConfig[] = [
  {
    id: "dpsa-psvc",
    name: "DPSA Public Service Vacancy Circulars",
    source_type: "DPSA",
    base_url: "https://www.dpsa.gov.za/newsroom/psvc/",
    is_active: true,
  },
  {
    id: "gov-za-vacancies",
    name: "South African Government Vacancies (gov.za)",
    source_type: "DPSA",
    base_url: "https://www.gov.za/about-government/government-vacancies",
    is_active: true,
  },
  {
    id: "jobicy-south-africa",
    name: "Jobicy South Africa",
    source_type: "API/RSS",
    base_url: "https://jobicy.com/api/v2/remote-jobs?count=20&geo=south-africa",
    is_active: true,
  },
  {
    id: "jobicy-accounting-finance",
    name: "Jobicy Accounting & Finance",
    source_type: "API/RSS",
    base_url: "https://jobicy.com/api/v2/remote-jobs?count=20&industry=accounting-finance",
    is_active: true,
  },
  {
    id: "remotive-sa",
    name: "Remotive South Africa Search",
    source_type: "API/RSS",
    base_url: "https://remotive.com/api/remote-jobs?search=South+Africa",
    is_active: true,
  },
  {
    id: "remotive-finance",
    name: "Remotive Finance & Accounting",
    source_type: "API/RSS",
    base_url: "https://remotive.com/api/remote-jobs?category=finance-legal",
    is_active: true,
  },
  {
    id: "arbeitnow-public",
    name: "Arbeitnow Public Job Board",
    source_type: "API/RSS",
    base_url: "https://www.arbeitnow.com/api/job-board-api",
    is_active: true,
  },
];

export function getAdapterForSource(type: SourceType): VacancySourceAdapter | null {
  return ADAPTERS[type] ?? null;
}
