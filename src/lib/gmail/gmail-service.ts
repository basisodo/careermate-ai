export interface PreSendCheckInput {
  isVacancyVerified: boolean;
  isVacancyOpen: boolean;
  applicationEmail?: string;
  mandatoryMet: boolean;
  cvReady: boolean;
  isDuplicate: boolean;
  masterPaused: boolean;
}

export interface PreSendCheckResult {
  allowed: boolean;
  reasons: string[];
}

export function isGmailConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      !process.env.GOOGLE_CLIENT_ID.includes("your-google-client-id")
  );
}

export function getGmailAuthUrl(state = "careermate_oauth"): string {
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/api/gmail/oauth/callback";
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/gmail.send",
    access_type: "offline",
    prompt: "consent",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function validatePreSendGates(input: PreSendCheckInput): PreSendCheckResult {
  const reasons: string[] = [];

  if (input.masterPaused) reasons.push("Master automation is currently paused.");
  if (!input.isVacancyVerified) reasons.push("Vacancy is not verified.");
  if (!input.isVacancyOpen) reasons.push("Vacancy closing date has passed.");
  if (!input.applicationEmail || !input.applicationEmail.includes("@")) {
    reasons.push("Verified application email address is missing.");
  }
  if (!input.mandatoryMet) reasons.push("Mandatory eligibility requirements are not met.");
  if (!input.cvReady) reasons.push("Tailored CV is not ready.");
  if (input.isDuplicate) reasons.push("Duplicate application already exists.");

  return {
    allowed: reasons.length === 0,
    reasons,
  };
}
