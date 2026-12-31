"use client";

import React, { useState } from "react";
import { Upload, FileText, Trash2, ShieldCheck, Sparkles, Download } from "lucide-react";
import { CandidateDocument } from "@/types/database";
import { INITIAL_CANDIDATE_PROFILE } from "@/lib/initial-profile";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<CandidateDocument[]>([]);
  const [docType, setDocType] = useState<CandidateDocument["document_type"]>("CV");

  // AI Generator state
  const [jobTitle, setJobTitle] = useState("");
  const [employer, setEmployer] = useState("");
  const [reference, setReference] = useState("");
  const [requirements, setRequirements] = useState("");
  const [generating, setGenerating] = useState(false);
  const [cvText, setCvText] = useState("");
  const [coverLetterText, setCoverLetterText] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const added: CandidateDocument[] = Array.from(files).map((file) => ({
      id: `${Date.now()}-${file.name}`,
      file_name: file.name,
      document_type: docType,
      mime_type: file.type || "application/octet-stream",
      size_bytes: file.size,
      uploaded_at: new Date().toLocaleDateString("en-ZA"),
      is_verified: false,
    }));

    setDocuments((prev) => [...added, ...prev]);
    e.target.value = "";
  };

  const removeDoc = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    try {
      const savedProfile = localStorage.getItem("careermate_candidate_profile_v1");
      const profile = savedProfile ? JSON.parse(savedProfile) : INITIAL_CANDIDATE_PROFILE;

      const res = await fetch("/api/documents/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          vacancy: { title: jobTitle, employer, reference, requirements },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate documents.");
      } else {
        setCvText(data.cv_text || "");
        setCoverLetterText(data.cover_letter_text || "");
        setEmailSubject(data.email_subject || "");
        setEmailBody(data.email_body || "");
      }
    } catch {
      setError("Network error while generating documents.");
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = async (format: "docx" | "pdf", title: string, content: string) => {
    if (!content) return;
    const res = await fetch("/api/documents/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format, title, content }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[^a-zA-Z0-9_-]/g, "_")}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Documents &amp; AI Generator</h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload your supporting documents and generate tailored, ATS-friendly CVs, cover letters, and application emails.
        </p>
      </div>

      {/* AI Document Generator */}
      <form onSubmit={handleGenerate} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600" /> Generate Tailored Application Pack
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="Position Title"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            value={employer}
            onChange={(e) => setEmployer(e.target.value)}
            placeholder="Employer Name"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Reference No. (optional)"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <textarea
          rows={3}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Paste key vacancy duties or requirements..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <button
          type="submit"
          disabled={generating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {generating ? "Generating..." : "Generate CV, Cover Letter & Email"}
        </button>

        {error && <p className="text-sm text-rose-600">{error}</p>}
      </form>

      {(cvText || coverLetterText) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Tailored CV (Editable)</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleExport("docx", `CV_${jobTitle || "Application"}`, cvText)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100"
                >
                  <Download className="w-3 h-3" /> Word
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("pdf", `CV_${jobTitle || "Application"}`, cvText)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200"
                >
                  <Download className="w-3 h-3" /> PDF
                </button>
              </div>
            </div>
            <textarea
              rows={14}
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Tailored Cover Letter (Editable)</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleExport("docx", `CoverLetter_${jobTitle || "Application"}`, coverLetterText)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100"
                >
                  <Download className="w-3 h-3" /> Word
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("pdf", `CoverLetter_${jobTitle || "Application"}`, coverLetterText)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200"
                >
                  <Download className="w-3 h-3" /> PDF
                </button>
              </div>
            </div>
            <textarea
              rows={14}
              value={coverLetterText}
              onChange={(e) => setCoverLetterText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
            />
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-semibold text-slate-900">Application Email Draft</h3>
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium"
            />
            <textarea
              rows={5}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>
      )}

      {/* Supporting Document Upload */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Supporting Documents ({documents.length})</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
            <ShieldCheck className="w-4 h-4" /> Protected Storage
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-sm font-medium text-slate-700">
            Document Type:
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as CandidateDocument["document_type"])}
              className="ml-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="CV">CV / Resume</option>
              <option value="Certificate">Certificate / Diploma</option>
              <option value="Transcript">Academic Transcript</option>
              <option value="ID">ID / Driver&apos;s Licence</option>
              <option value="Other">Other Supporting Document</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition-colors">
          <Upload className="w-7 h-7 text-blue-600 mb-2" />
          <span className="text-sm font-medium text-slate-900">Click to select PDF or Word (.docx) files</span>
          <input type="file" multiple accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />
        </label>

        {documents.length > 0 && (
          <ul className="divide-y divide-slate-200">
            {documents.map((doc) => (
              <li key={doc.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{doc.file_name}</p>
                    <p className="text-xs text-slate-500">
                      {doc.document_type} &bull; {(doc.size_bytes / 1024).toFixed(1)} KB &bull; {doc.uploaded_at}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeDoc(doc.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                  aria-label="Remove document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
