import { DiscoveredVacancy, VacancySourceAdapter, VacancySourceConfig } from "../types";

function extractTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  if (!match) return "";
  return match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}

export class RssVacancyAdapter implements VacancySourceAdapter {
  sourceName = "Permitted RSS/Atom Feed";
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

      const xml = await res.text();
      const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

      return items
        .map((item): DiscoveredVacancy | null => {
          const title = extractTag(item, "title");
          const link = extractTag(item, "link");
          const pubDate = extractTag(item, "pubDate");
          if (!title || !link) return null;

          return {
            title,
            employer: config.name,
            original_url: link,
            published_at: pubDate ? new Date(pubDate).toISOString() : undefined,
            verification_status: "unverified",
          };
        })
        .filter((v): v is DiscoveredVacancy => v !== null);
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }
}
