import { NextResponse } from "next/server";
import { isGmailConfigured } from "@/lib/gmail/gmail-service";

export async function GET() {
  return NextResponse.json({
    configured: isGmailConfigured(),
    scope: "https://www.googleapis.com/auth/gmail.send",
  });
}
