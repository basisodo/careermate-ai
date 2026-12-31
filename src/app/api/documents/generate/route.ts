import { NextRequest, NextResponse } from "next/server";
import { generateTailoredDocuments } from "@/lib/documents/generator";
import { INITIAL_CANDIDATE_PROFILE } from "@/lib/initial-profile";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profile = body.profile || INITIAL_CANDIDATE_PROFILE;
    const vacancy = body.vacancy;

    if (!vacancy?.title || !vacancy?.employer) {
      return NextResponse.json(
        { error: "Vacancy title and employer are required." },
        { status: 400 }
      );
    }

    const pack = await generateTailoredDocuments(profile, vacancy);
    return NextResponse.json(pack);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Document generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
