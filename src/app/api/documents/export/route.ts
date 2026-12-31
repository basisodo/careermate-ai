import { NextRequest, NextResponse } from "next/server";
import { exportToDocx, exportToPdf } from "@/lib/documents/generator";

export async function POST(req: NextRequest) {
  try {
    const { format, title, content } = await req.json();
    if (!format || !content) {
      return NextResponse.json({ error: "Missing format or content." }, { status: 400 });
    }

    const safeTitle = (title || "CareerMate_Document").replace(/[^a-zA-Z0-9_-]/g, "_");

    if (format === "docx") {
      const buffer = await exportToDocx(title || "CareerMate Document", content);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${safeTitle}.docx"`,
        },
      });
    }

    if (format === "pdf") {
      const pdfBytes = await exportToPdf(title || "CareerMate Document", content);
      return new NextResponse(Buffer.from(pdfBytes), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${safeTitle}.pdf"`,
        },
      });
    }

    return NextResponse.json({ error: "Unsupported format." }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Export failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
