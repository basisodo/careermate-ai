"use client";

import React, { useState } from "react";
import { Briefcase, Search, ExternalLink, CheckCircle2 } from "lucide-react";
import { ApplicationStatus } from "@/types/database";

const ALL_STATUSES: ApplicationStatus[] = [
  "New vacancy",
  "Shortlisted",
  "Preparing documents",
  "Ready for email submission",
  "Email sent",
  "Manual submission required",
  "Manually submitted",
  "Acknowledgement received",
  "Interview invitation",
  "Interview completed",
  "Successful",
  "Unsuccessful",
  "Withdrawn",
  "Failed submission",
];

interface TrackedApplication {
  id: string;
  employer: string;
  position: string;
  reference: string;
  method: "email" | "manual_portal";
  closing_date: string;
  status: ApplicationStatus;
  original_url: string;
}

export default function ApplicationsPage() {
  const [apps, setApps] = useState<TrackedApplication[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filtered = apps.filter((a) => {
    const matchesSearch =
      !search ||
      a.position.toLowerCase().includes(search.toLowerCase()) ||
      a.employer.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const markManuallySubmitted = (id: string) => {
    setApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Manually submitted" } : a))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Application Tracker</h1>
        <p className="text-sm text-slate-600 mt-1">
          Track all email and manual portal applications, statuses, and submission confirmations.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employer or position..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        {filtered.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm text-slate-500">
              No applications tracked yet. Discovered vacancies and manual portal applications will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filtered.map((app) => (
              <div key={app.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-slate-900">{app.position}</h3>
                  <p className="text-xs text-slate-600">
                    {app.employer} &bull; Ref: {app.reference || "N/A"} &bull; Closes: {app.closing_date}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
                    {app.status}
                  </span>
                  {app.status === "Manual submission required" && (
                    <button
                      type="button"
                      onClick={() => markManuallySubmitted(app.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Submitted
                    </button>
                  )}
                  <a
                    href={app.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-slate-500 hover:text-blue-600"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
