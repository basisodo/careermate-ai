import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_SA_SOURCES, getAdapterForSource } from "@/lib/vacancies/registry";
import { deduplicateVacancies } from "@/lib/vacancies/discovery-service";
import { DiscoveredVacancy } from "@/lib/vacancies/types";

export async function POST() {
  const discovered: DiscoveredVacancy[] = [];
  const sourceResults: Array<{ source: string; count: number; status: string }> = [];

  for (const source of DEFAULT_SA_SOURCES) {
    if (!source.is_active) continue;
    const adapter = getAdapterForSource(source.source_type);
    if (!adapter) continue;

    try {
      const items = await adapter.fetchVacancies(source);
      discovered.push(...items);
      sourceResults.push({
        source: source.name,
        count: items.length,
        status: items.length > 0 ? "ok" : "no_items_or_unreachable",
      });
    } catch {
      sourceResults.push({
        source: source.name,
        count: 0,
        status: "error",
      });
    }
  }

  const uniqueVacancies = deduplicateVacancies(discovered);

  // Persist to Supabase if configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let persistedCount = 0;

  if (supabaseUrl && serviceKey && uniqueVacancies.length > 0) {
    const supabase = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase
      .from("vacancies")
      .upsert(
        uniqueVacancies.map((v) => ({
          external_id: v.external_id,
          title: v.title,
          employer: v.employer,
          department: v.department,
          province: v.province,
          location: v.location,
          salary_text: v.salary_text,
          employment_type: v.employment_type,
          application_instructions: v.application_instructions,
          application_email: v.application_email,
          original_url: v.original_url,
          published_at: v.published_at,
          closing_date: v.closing_date,
          verification_status: v.verification_status,
          content_hash: v.content_hash,
          last_verified_at: new Date().toISOString(),
        })),
        { onConflict: "content_hash" }
      )
      .select("id");

    if (!error && data) {
      persistedCount = data.length;
    }
  }

  return NextResponse.json({
    discovered_total: discovered.length,
    unique_total: uniqueVacancies.length,
    persisted_count: persistedCount,
    sources: sourceResults,
    vacancies: uniqueVacancies,
  });
}
