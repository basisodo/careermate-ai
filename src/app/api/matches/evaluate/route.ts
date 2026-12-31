import { NextRequest, NextResponse } from "next/server";
import { evaluateVacancyMatch } from "@/lib/matching/matching-service";
import { INITIAL_CANDIDATE_PROFILE } from "@/lib/initial-profile";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profile = body.profile || INITIAL_CANDIDATE_PROFILE;
    const vacancy = body.vacancy;

    if (!vacancy || !vacancy.title || !vacancy.employer) {
      return NextResponse.json(
        { error: "Missing required vacancy fields (title, employer)." },
        { status: 400 }
      );
    }

    const result = await evaluateVacancyMatch(profile, vacancy);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Matching evaluation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
