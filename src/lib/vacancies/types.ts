export type SourceType =
  | "DPSA"
  | "Provincial"
  | "Municipal"
  | "PublicEntity"
  | "Private"
  | "API/RSS";

export type VerificationStatus = "verified" | "unverified" | "expired";

export interface DiscoveredVacancy {
  external_id?: string;
  title: string;
  employer: string;
  department?: string;
  province?: string;
  location?: string;
  salary_text?: string;
  employment_type?: string;
  qualification_req?: string;
  experience_req?: string;
  essential_skills?: string[];
  preferred_skills?: string[];
  application_instructions?: string;
  application_email?: string;
  original_url: string;
  published_at?: string;
  closing_date?: string; // YYYY-MM-DD
  verification_status: VerificationStatus;
}

export interface VacancySourceConfig {
  id: string;
  name: string;
  source_type: SourceType;
  base_url: string;
  is_active: boolean;
}

export interface VacancySourceAdapter {
  sourceName: string;
  sourceType: SourceType;
  fetchVacancies(config: VacancySourceConfig): Promise<DiscoveredVacancy[]>;
}
