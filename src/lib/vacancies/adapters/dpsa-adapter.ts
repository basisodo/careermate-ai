import { DiscoveredVacancy, VacancySourceAdapter, VacancySourceConfig } from "../types";

/**
 * DPSA (Department of Public Service and Administration) Circular Adapter.
 * Respects source availability and never fabricates vacancies if unreachable.
 */
export class DpsaVacancyAdapter implements VacancySourceAdapter {
  sourceName = "DPSA Public Service Vacancy Circulars";
  sourceType = "DPSA" as const;

  async fetchVacancies(config: VacancySourceConfig): Promise<DiscoveredVacancy[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(config.base_url, {
        headers: { "User-Agent": "CareerMateAI/1.0 (+https://careermate.local)" },
        signal: controller.signal,
      });
      if (!res.ok) return [];

      const html = await res.text();
      const pdfLinks = Array.from(
        html.matchAll(/href=["']([^"']*psvc[^"']*\.pdf)["']/gi)
      ).slice(0, 5);

      return pdfLinks.map((m, idx) => {
        const rawUrl = m[1];
        const originalUrl = rawUrl.startsWith("http")
          ? rawUrl
          : new URL(rawUrl, config.base_url).toString();
        return {
          external_id: `dpsa-circular-${idx + 1}`,
          title: `DPSA Public Service Vacancy Circular (${rawUrl.split("/").pop() || "PDF"})`,
          employer: "South African Government (DPSA)",
          department: "National & Provincial Departments",
          province: "Nationwide",
          employment_type: "Permanent / Contract / Internship",
          application_instructions: "Review official DPSA circular PDF for Z83 / department-specific instructions.",
          original_url: originalUrl,
          verification_status: "verified",
        };
      });
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }
}
