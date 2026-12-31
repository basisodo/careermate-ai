import { DiscoveredVacancy, VacancySourceAdapter, VacancySourceConfig } from "../types";

/**
 * Free, no-credit-card, no-API-key public JSON job feed adapter (e.g. Remotive, Arbeitnow).
 */
export class PublicJsonVacancyAdapter implements VacancySourceAdapter {
  sourceName = "Public JSON Job API";
  sourceType = "API/RSS" as const;

  async fetchVacancies(config: VacancySourceConfig): Promise<DiscoveredVacancy[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(config.base_url, {
        headers: { "User-Agent": "CareerMateAI/1.0 (+https://careermate.local)" },
        signal: controller.signal,
      });
      if (!res.ok) return [];

      const json = await res.json();

      // Remotive & Jobicy format: { jobs: [...] }
      if (Array.isArray(json.jobs)) {
        return json.jobs.slice(0, 20).map((job: Record<string, unknown>): DiscoveredVacancy => ({
          external_id: String(job.id || ""),
          title: String(job.title || job.jobTitle || "Untitled"),
          employer: String(job.company_name || job.companyName || config.name),
          province: String(job.candidate_required_location || job.jobGeo || "South Africa"),
          employment_type: String(job.job_type || (Array.isArray(job.jobType) ? job.jobType.join(", ") : job.jobType) || "Full-time"),
          salary_text: job.salary ? String(job.salary) : undefined,
          original_url: String(job.url || config.base_url),
          published_at: job.publication_date || job.pubDate ? String(job.publication_date || job.pubDate) : undefined,
          verification_status: "verified",
        }));
      }

      // Arbeitnow format: { data: [...] }
      if (Array.isArray(json.data)) {
        return json.data.slice(0, 15).map((job: Record<string, unknown>): DiscoveredVacancy => ({
          external_id: String(job.slug || ""),
          title: String(job.title || "Untitled"),
          employer: String(job.company_name || config.name),
          province: String(job.location || "Remote"),
          employment_type: Array.isArray(job.job_types) ? job.job_types.join(", ") : "Full-time",
          original_url: String(job.url || config.base_url),
          verification_status: "verified",
        }));
      }

      return [];
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }
}
