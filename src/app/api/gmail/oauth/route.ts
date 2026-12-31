import { NextResponse } from "next/server";
import { getGmailAuthUrl, isGmailConfigured } from "@/lib/gmail/gmail-service";

export async function GET() {
  if (!isGmailConfigured()) {
    return NextResponse.json(
      {
        error:
          "Google OAuth credentials (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET) are not configured in .env.local.",
      },
      { status: 400 }
    );
  }
  return NextResponse.redirect(getGmailAuthUrl());
}
