"use client";

import React, { useState } from "react";
import { Settings, PauseCircle, PlayCircle, Save, CheckCircle2 } from "lucide-react";

export default function AutomationSettingsPage() {
  const [masterPaused, setMasterPaused] = useState(false);
  const [minScore, setMinScore] = useState(75);
  const [notifyDashboard, setNotifyDashboard] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Automation Settings</h1>
          <p className="text-sm text-slate-600 mt-1">
            Configure search priorities, minimum match score, notifications, and the master automation switch.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle2 className="w-4 h-4" /> Settings saved.
        </div>
      )}

      {/* Master Pause Control */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <Settings className="w-4 h-4 text-blue-600" /> Master Automation Control
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Immediately prevents any new automatic email applications from being sent.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMasterPaused(!masterPaused)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            masterPaused
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "bg-amber-600 text-white hover:bg-amber-700"
          }`}
        >
          {masterPaused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
          {masterPaused ? "Resume Automation" : "PAUSE AUTOMATION"}
        </button>
      </div>

      {/* Matching & Notifications */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-900">Matching &amp; Notifications</h2>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Minimum Suggested Match Score ({minScore}%)
          </label>
          <input
            type="range"
            min={50}
            max={95}
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="w-full max-w-sm"
          />
        </div>
        <div className="space-y-2 pt-2">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={notifyDashboard}
              onChange={(e) => setNotifyDashboard(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Enable Dashboard Notifications
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Enable Email Notifications
          </label>
        </div>
      </div>
    </form>
  );
}
