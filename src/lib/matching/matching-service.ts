import { CandidateProfile } from "@/types/database";
import { DiscoveredVacancy } from "@/lib/vacancies/types";

export type MatchCategory =
  | "Strong match"
  | "Potential match"
  | "Low match"
  | "Not eligible";

export interface MatchExplanation {
  summary: string;
  met_requirements: string[];
  missing_requirements: string[];
  needs_confirmation: string[];
  wil_accepted: string;
}

export interface JobMatchResult {
  suitability_score: number;
  category: MatchCategory;
  mandatory_met: boolean;
  explanation: MatchExplanation;
}

export function determineCategory(
  score: number,
  mandatoryMet: boolean
): MatchCategory {
  if (!mandatoryMet) return "Not eligible";
  if (score >= 75) return "Strong match";
  if (score >= 50) return "Potential match";
  return "Low match";
}

export async function evaluateVacancyMatch(
  profile: CandidateProfile,
  vacancy: DiscoveredVacancy
): Promise<JobMatchResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const prompt = `You are a strict, honest South African recruitment eligibility evaluator for CareerMate AI.
Evaluate the candidate's suitability for the vacancy below.

RULES:
1. NEVER invent qualifications, marks, employment history, software experience, or professional registrations.
2. A high score must NEVER override an unmet mandatory requirement (e.g., mandatory CA(SA) registration, mandatory 5+ years post-article experience, or mandatory driver's licence if missing). If any mandatory requirement is unmet, set mandatory_met = false.
3. Explicitly evaluate whether Work Integrated Learning (WIL) / in-service training is accepted.
4. Note if the candidate's WIL duration is unconfirmed (duration_confirmed: ${profile.work_experience[0]?.duration_confirmed ?? false}).

CANDIDATE PROFILE:
${JSON.stringify(profile, null, 2)}

VACANCY:
${JSON.stringify(vacancy, null, 2)}

Respond ONLY with valid JSON matching this exact schema:
{
  "suitability_score": <integer 0-100>,
  "mandatory_met": <boolean>,
  "explanation": {
    "summary": "<concise 1-2 sentence explanation>",
    "met_requirements": ["<item>"],
    "missing_requirements": ["<item>"],
    "needs_confirmation": ["<item>"],
    "wil_accepted": "<Yes / No / Unclear — brief reason>"
  }
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const parsed = JSON.parse(rawText);

  const score = Math.max(0, Math.min(100, Math.round(Number(parsed.suitability_score) || 0)));
  const mandatoryMet = Boolean(parsed.mandatory_met);

  return {
    suitability_score: score,
    category: determineCategory(score, mandatoryMet),
    mandatory_met: mandatoryMet,
    explanation: {
      summary: parsed.explanation?.summary || "Evaluation completed.",
      met_requirements: Array.isArray(parsed.explanation?.met_requirements)
        ? parsed.explanation.met_requirements
        : [],
      missing_requirements: Array.isArray(parsed.explanation?.missing_requirements)
        ? parsed.explanation.missing_requirements
        : [],
      needs_confirmation: Array.isArray(parsed.explanation?.needs_confirmation)
        ? parsed.explanation.needs_confirmation
        : [],
      wil_accepted: parsed.explanation?.wil_accepted || "Unclear",
    },
  };
}
