import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { CandidateProfile } from "@/types/database";

export interface GeneratedApplicationPack {
  cv_text: string;
  cover_letter_text: string;
  email_subject: string;
  email_body: string;
}

export async function generateTailoredDocuments(
  profile: CandidateProfile,
  vacancy: { title: string; employer: string; reference?: string; requirements?: string }
): Promise<GeneratedApplicationPack> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const prompt = `You are a professional South African career writer for CareerMate AI.
Generate an ATS-friendly tailored CV, a tailored cover letter, and a professional application email for the vacancy below.

STRICT HONESTY RULES:
1. NEVER invent qualifications, marks, employment history, references, software experience, or achievements.
2. Use ONLY verified information from the candidate profile. If essential info (like exact employer name or phone/email) is missing, use a clear placeholder like [Insert Phone Number].
3. Keep formatting clean, plain-text/markdown with clear section headings.

CANDIDATE PROFILE:
${JSON.stringify(profile, null, 2)}

VACANCY:
Title: ${vacancy.title}
Employer: ${vacancy.employer}
Reference: ${vacancy.reference || "N/A"}
Requirements/Details: ${vacancy.requirements || "Standard finance/accounting administration"}

Respond ONLY with valid JSON:
{
  "cv_text": "<full ATS-friendly CV text>",
  "cover_letter_text": "<full tailored cover letter text>",
  "email_subject": "<concise application email subject>",
  "email_body": "<professional email body>"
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
          temperature: 0.2,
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

  return {
    cv_text: parsed.cv_text || "",
    cover_letter_text: parsed.cover_letter_text || "",
    email_subject: parsed.email_subject || `Application: ${vacancy.title}`,
    email_body: parsed.email_body || "",
  };
}

export async function exportToDocx(title: string, content: string): Promise<Buffer> {
  const lines = content.split("\n");
  const children = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.HEADING_1,
    }),
    ...lines.map(
      (line) =>
        new Paragraph({
          children: [new TextRun({ text: line, size: 22 })],
          spacing: { after: 100 },
        })
    ),
  ];

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return Packer.toBuffer(doc);
}

export async function exportToPdf(title: string, content: string): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { height } = page.getSize();
  let y = height - 50;
  const margin = 50;
  const maxWidth = 495;

  page.drawText(title, {
    x: margin,
    y,
    size: 14,
    font: boldFont,
    color: rgb(0.06, 0.09, 0.16),
  });
  y -= 24;

  const lines = content.split("\n");
  for (const rawLine of lines) {
    const words = rawLine.split(" ");
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const width = font.widthOfTextAtSize(testLine, 10);
      if (width > maxWidth) {
        if (y < 50) {
          page = pdfDoc.addPage([595.28, 841.89]);
          y = height - 50;
        }
        page.drawText(currentLine, { x: margin, y, size: 10, font, color: rgb(0.15, 0.15, 0.15) });
        y -= 14;
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (y < 50) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = height - 50;
    }
    page.drawText(currentLine, { x: margin, y, size: 10, font, color: rgb(0.15, 0.15, 0.15) });
    y -= 14;
  }

  return pdfDoc.save();
}
