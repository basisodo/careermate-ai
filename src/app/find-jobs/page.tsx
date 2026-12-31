"use client";

import React, { useState } from "react";
import { Search, RefreshCw, ExternalLink, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { DiscoveredVacancy } from "@/lib/vacancies/types";

const SA_PROVINCES = [
  "All Provinces",
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "North West",
  "Northern Cape",
  "Western Cape",
  "Nationwide",
];

const EMPLOYMENT_TYPES = [
  "All Types",
  "Permanent",
  "Fixed-term",
  "Temporary",
  "Internship",
  "In-service training",
  "Graduate programme",
  "Learnership",
];

export default function FindJobsPage() {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("All Provinces");
  const [empType, setEmpType] = useState("All Types");
  const [loading, setLoading] = useState(false);
  const [vacancies, setVacancies] = useState<Array<DiscoveredVacancy & { content_hash?: string }>>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const runDiscovery = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/vacancies/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, province, empType }),
      });
      const data = await res.json();
      setVacancies(data.vacancies || []);
      const sourceSummary = (data.sources || [])
        .map((s: { source: string; count: number; status: string }) => `${s.source}: ${s.count} (${s.status})`)
        .join(" | ");
      setStatusMsg(
        `Checked ${data.sources?.length || 0} source(s). Found ${data.unique_total || 0} unique item(s). ${sourceSummary ? `[${sourceSummary}]` : ""}`
      );
    } catch {
      setStatusMsg("Discovery request failed. Please check network or source availability.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = vacancies.filter((v) => {
    const matchesQuery =
      !query ||
      v.title.toLowerCase().includes(query.toLowerCase()) ||
      v.employer.toLowerCase().includes(query.toLowerCase());
    const matchesProvince =
      province === "All Provinces" ||
      (v.province || "").toLowerCase().includes(province.toLowerCase());
    const matchesType =
      empType === "All Types" ||
      (v.employment_type || "").toLowerCase().includes(empType.toLowerCase());
    return matchesQuery && matchesProvince && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Find Jobs (South Africa)</h1>
          <p className="text-sm text-slate-600 mt-1">
            Discover verified vacancies from DPSA, government departments, public entities, and permitted feeds.
          </p>
        </div>
        <button
          onClick={runDiscovery}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Discovering..." : "Run Vacancy Discovery"}
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-sm">
          {statusMsg}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or employer (e.g. Financial Administrator)..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          {SA_PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={empType}
          onChange={(e) => setEmpType(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            No vacancies loaded yet. Click &ldquo;Run Vacancy Discovery&rdquo; to fetch from configured South African sources.
          </div>
        ) : (
          filtered.map((v, idx) => (
            <div
              key={v.content_hash || idx}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-slate-900">{v.title}</h3>
                  {v.verification_status === "verified" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  )}
                  {v.verification_status === "unverified" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-medium">
                      <AlertTriangle className="w-3 h-3" /> Unverified
                    </span>
                  )}
                  {v.verification_status === "expired" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-medium">
                      <Clock className="w-3 h-3" /> Expired
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600">
                  {v.employer} {v.province ? `• ${v.province}` : ""} {v.employment_type ? `• ${v.employment_type}` : ""}
                </p>
                {v.application_instructions && (
                  <p className="text-xs text-slate-500">{v.application_instructions}</p>
                )}
              </div>
              <a
                href={v.original_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 shrink-0"
              >
                Original Advert <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
