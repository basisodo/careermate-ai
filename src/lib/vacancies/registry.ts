import { SourceType, VacancySourceAdapter, VacancySourceConfig } from "./types";
import { RssVacancyAdapter } from "./adapters/rss-adapter";
import { DpsaVacancyAdapter } from "./adapters/dpsa-adapter";

const ADAPTERS: Partial<Record<SourceType, VacancySourceAdapter>> = {
  "API/RSS": new RssVacancyAdapter(),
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
];

export function getAdapterForSource(type: SourceType): VacancySourceAdapter | null {
  return ADAPTERS[type] ?? null;
}
