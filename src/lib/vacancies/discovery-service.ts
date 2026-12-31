import crypto from "crypto";
import { DiscoveredVacancy, VerificationStatus } from "./types";

/**
 * Generates a deterministic SHA-256 content hash for duplicate detection.
 */
export function computeVacancyHash(v: Pick<DiscoveredVacancy, "title" | "employer" | "closing_date" | "original_url">): string {
  const normalized = [
    v.title.trim().toLowerCase(),
    v.employer.trim().toLowerCase(),
    (v.closing_date || "").trim(),
    v.original_url.trim().toLowerCase(),
  ].join("|");
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

/**
 * Checks whether a vacancy's closing date has passed (in SAST / UTC+2).
 */
export function isVacancyExpired(closingDate?: string): boolean {
  if (!closingDate) return false;
  const parsed = new Date(`${closingDate}T23:59:59+02:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() < Date.now();
}

/**
 * Enforces expiry rules: never represent an expired vacancy as open.
 */
export function resolveVerificationStatus(
  v: DiscoveredVacancy
): VerificationStatus {
  if (isVacancyExpired(v.closing_date)) {
    return "expired";
  }
  return v.verification_status;
}

const SA_KEYWORDS = [
  "south africa",
  "nationwide",
  "gauteng",
  "western cape",
  "kwazulu-natal",
  "eastern cape",
  "free state",
  "limpopo",
  "mpumalanga",
  "north west",
  "northern cape",
  "johannesburg",
  "cape town",
  "pretoria",
  "durban",
  "tshwane",
  "ekurhuleni",
  "gqeberha",
  "bloemfontein",
  "polokwane",
  "nelspruit",
  "mbombela",
  "kimberley",
  "dpsa",
  ".gov.za",
  ".co.za",
  "africa",
  "emea",
  "worldwide",
  "anywhere",
];

export function isSouthAfricaOpportunity(v: DiscoveredVacancy): boolean {
  const haystack = [
    v.province || "",
    v.location || "",
    v.employer || "",
    v.original_url || "",
  ]
    .join(" ")
    .toLowerCase();

  return SA_KEYWORDS.some((kw) => haystack.includes(kw));
}

/**
 * Deduplicates a list of discovered vacancies in-memory by content_hash
 * and restricts results to South Africa-based opportunities.
 */
export function deduplicateVacancies(
  vacancies: DiscoveredVacancy[]
): Array<DiscoveredVacancy & { content_hash: string }> {
  const seen = new Set<string>();
  const result: Array<DiscoveredVacancy & { content_hash: string }> = [];

  for (const v of vacancies) {
    if (!isSouthAfricaOpportunity(v)) continue;
    const hash = computeVacancyHash(v);
    if (seen.has(hash)) continue;
    seen.add(hash);
    result.push({
      ...v,
      verification_status: resolveVerificationStatus(v),
      content_hash: hash,
    });
  }

  return result;
}
