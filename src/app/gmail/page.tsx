"use client";

import React, { useEffect, useState } from "react";
import { Mail, ShieldCheck, PauseCircle, PlayCircle, AlertTriangle, RefreshCw } from "lucide-react";

export default function GmailConnectionPage() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    fetch("/api/gmail/status")
      .then((r) => r.json())
      .then((d) => setConfigured(Boolean(d.configured)))
      .catch(() => setConfigured(false));
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gmail Connection &amp; Automation</h1>
          <p className="text-sm text-slate-600 mt-1">
            Official Google OAuth 2.0 integration with least-privilege permissions. Passwords are never requested or stored.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            paused
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "bg-amber-600 text-white hover:bg-amber-700"
          }`}
        >
          {paused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
          {paused ? "Resume Automatic Sending" : "Pause Automatic Sending"}
        </button>
      </div>

      {/* OAuth Setup Status */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Mail className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="font-semibold text-slate-900">Google OAuth 2.0 Status</h2>
              <p className="text-xs text-slate-500">Scope: https://www.googleapis.com/auth/gmail.send</p>
            </div>
          </div>
          {configured ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
              <ShieldCheck className="w-4 h-4" /> Credentials Configured
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium">
              <AlertTriangle className="w-4 h-4" /> Setup Required
            </span>
          )}
        </div>

        {!configured && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            <p className="font-semibold text-slate-900">To enable Gmail sending:</p>
            <p>1. Create OAuth 2.0 Client ID credentials in Google Cloud Console (enable Gmail API).</p>
            <p>2. Add <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code>, and <code>GOOGLE_REDIRECT_URI</code> to <code>.env.local</code>.</p>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="/api/gmail/oauth"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
              configured
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-slate-200 text-slate-500 pointer-events-none"
            }`}
          >
            Connect Gmail
          </a>
          <button
            type="button"
            disabled={!configured}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4" /> Test Connection
          </button>
        </div>
      </div>

      {/* Sending History */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900 mb-3">Email Sending History &amp; Failed Attempts</h2>
        <p className="text-sm text-slate-500 py-6 text-center">
          No emails have been sent yet. All automatic sends are logged with their Gmail message ID or failure reason.
        </p>
      </div>
    </div>
  );
}
