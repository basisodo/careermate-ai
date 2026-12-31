"use client";

import React, { useState } from "react";
import { Sparkles, CheckCircle2, XCircle, HelpCircle, Briefcase } from "lucide-react";
import { INITIAL_CANDIDATE_PROFILE } from "@/lib/initial-profile";
import { JobMatchResult } from "@/lib/matching/matching-service";

export default function JobMatchesPage() {
  const [title, setTitle] = useState("");
  const [employer, setEmployer] = useState("");
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JobMatchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const savedProfile = localStorage.getItem("careermate_candidate_profile_v1");
      const profile = savedProfile ? JSON.parse(savedProfile) : INITIAL_CANDIDATE_PROFILE;

      const res = await fetch("/api/matches/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          vacancy: {
            title,
            employer,
            qualification_req: requirements,
            original_url: "https://careermate.local/manual-check",
            verification_status: "unverified",
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Evaluation failed.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while evaluating match.");
    } finally {
      setLoading(false);
    }
  };

  const badgeColor = (cat?: string) => {
    if (cat === "Strong match") return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (cat === "Potential match") return "bg-blue-100 text-blue-800 border-blue-200";
    if (cat === "Low match") return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-rose-100 text-rose-800 border-rose-200";
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Job Matches</h1>
        <p className="text-sm text-slate-600 mt-1">
          Evaluate any South African vacancy against your verified profile. Mandatory requirements are strictly enforced.
        </p>
      </div>

      <form onSubmit={handleEvaluate} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-blue-600" /> Evaluate a Vacancy
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Job Title (e.g. Financial Administrator)"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            value={employer}
            onChange={(e) => setEmployer(e.target.value)}
            placeholder="Employer (e.g. SANParks / National Treasury)"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <textarea
          rows={4}
          required
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Paste the vacancy requirements, duties, NQF level, experience, and software requirements..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Evaluating with Gemini AI..." : "Evaluate Suitability"}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Suitability Score</p>
              <p className="text-3xl font-bold text-slate-900">{result.suitability_score}%</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${badgeColor(result.category)}`}>
                {result.category}
              </span>
              <span className="text-xs font-medium text-slate-600">
                Mandatory Met: {result.mandatory_met ? "Yes" : "No"}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-700">{result.explanation.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200">
              <h3 className="font-semibold text-emerald-900 flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Requirements Met
              </h3>
              <ul className="list-disc list-inside space-y-1 text-emerald-800 text-xs">
                {result.explanation.met_requirements.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="p-3 rounded-lg bg-rose-50/60 border border-rose-200">
              <h3 className="font-semibold text-rose-900 flex items-center gap-1.5 mb-2">
                <XCircle className="w-4 h-4 text-rose-600" /> Missing Requirements
              </h3>
              <ul className="list-disc list-inside space-y-1 text-rose-800 text-xs">
                {result.explanation.missing_requirements.length === 0 ? (
                  <li>None identified</li>
                ) : (
                  result.explanation.missing_requirements.map((item, i) => <li key={i}>{item}</li>)
                )}
              </ul>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-amber-600" /> Needs Confirmation &amp; WIL Status
            </p>
            <p>
              <strong>WIL Accepted:</strong> {result.explanation.wil_accepted}
            </p>
            {result.explanation.needs_confirmation.length > 0 && (
              <ul className="list-disc list-inside">
                {result.explanation.needs_confirmation.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
