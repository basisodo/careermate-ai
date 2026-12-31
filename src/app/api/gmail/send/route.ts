import { NextRequest, NextResponse } from "next/server";
import { isGmailConfigured, validatePreSendGates } from "@/lib/gmail/gmail-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!isGmailConfigured()) {
      return NextResponse.json(
        {
          status: "failed",
          error: "Gmail OAuth 2.0 is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local.",
        },
        { status: 400 }
      );
    }

    const gate = validatePreSendGates({
      isVacancyVerified: Boolean(body.isVacancyVerified),
      isVacancyOpen: Boolean(body.isVacancyOpen),
      applicationEmail: body.recipient,
      mandatoryMet: Boolean(body.mandatoryMet),
      cvReady: Boolean(body.cvReady),
      isDuplicate: Boolean(body.isDuplicate),
      masterPaused: Boolean(body.masterPaused),
    });

    if (!gate.allowed) {
      return NextResponse.json(
        {
          status: "routed_to_review_queue",
          reasons: gate.reasons,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      status: "ready_for_oauth_token",
      message: "Pre-send gates passed. Connect your Gmail account via OAuth to dispatch.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gmail send check failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
