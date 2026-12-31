"use client";

import React, { useState } from "react";
import { INITIAL_CANDIDATE_PROFILE } from "@/lib/initial-profile";
import { CandidateProfile } from "@/types/database";
import { CheckCircle2, AlertCircle, Save, Plus, Trash2 } from "lucide-react";

const STORAGE_KEY = "careermate_candidate_profile_v1";

const SA_PROVINCES = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "North West",
  "Northern Cape",
  "Western Cape",
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<CandidateProfile>(() => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          return JSON.parse(raw);
        } catch {
          // ignore invalid local storage
        }
      }
    }
    return INITIAL_CANDIDATE_PROFILE;
  });
  const [savedNotice, setSavedNotice] = useState(false);
  const [newSkill, setNewSkill] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const updateExperienceDuration = (months: number, confirmed: boolean) => {
    setProfile((prev) => ({
      ...prev,
      work_experience: prev.work_experience.map((exp, idx) =>
        idx === 0 ? { ...exp, duration_months: months, duration_confirmed: confirmed } : exp
      ),
    }));
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed || profile.skills.includes(trimmed)) return;
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setNewSkill("");
  };

  const removeSkill = (skill: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const primaryExp = profile.work_experience[0];

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Candidate Profile</h1>
          <p className="text-sm text-slate-600 mt-1">
            Verified personal details, qualifications, WIL experience, and career direction.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Profile
        </button>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Profile saved locally. Connect Supabase in .env.local to sync to cloud database.</span>
        </div>
      )}

      {/* WIL Duration Confirmation Alert */}
      {primaryExp && !primaryExp.duration_confirmed && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Action Required: Confirm WIL / In-Service Training Duration</span>
          </div>
          <p className="text-xs text-amber-800">
            Your practical experience has been noted as &ldquo;more than 12 months&rdquo; and also previously described as &ldquo;24 months (two years)&rdquo;. Please confirm the exact duration below before using it in final CVs and applications.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="text-xs font-medium">
              Exact Duration (months):
              <input
                type="number"
                min={1}
                max={120}
                value={primaryExp.duration_months}
                onChange={(e) => updateExperienceDuration(Number(e.target.value), false)}
                className="ml-2 w-20 px-2 py-1 rounded border border-amber-300 bg-white text-slate-900"
              />
            </label>
            <button
              type="button"
              onClick={() => updateExperienceDuration(primaryExp.duration_months, true)}
              className="px-3 py-1 rounded bg-amber-600 text-white text-xs font-medium hover:bg-amber-700"
            >
              Confirm {primaryExp.duration_months} Months
            </button>
          </div>
        </div>
      )}

      {/* Personal Details */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-900">Personal &amp; Location Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              placeholder="your.email@gmail.com"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              value={profile.phone || ""}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+27 ..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Current Province</label>
            <select
              value={profile.province}
              onChange={(e) => setProfile({ ...profile, province: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {SA_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700 pt-1">
          <input
            type="checkbox"
            checked={profile.relocation_open}
            onChange={(e) => setProfile({ ...profile, relocation_open: e.target.checked })}
            className="rounded border-slate-300 text-blue-600"
          />
          Open to relocation across all 9 South African provinces
        </label>
      </div>

      {/* Qualifications */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="font-semibold text-slate-900">Qualifications</h2>
        {profile.qualifications.map((q) => (
          <div key={q.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900">{q.title}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                {q.pathway}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Completion Period: {q.completion_period} &bull; {q.nqf_level}
            </p>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="font-semibold text-slate-900">Practical Duties &amp; Skills</h2>
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-xs font-medium"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                className="hover:text-rose-600"
                aria-label={`Remove ${skill}`}
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Add a verified skill..."
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-900"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      {/* Career Direction */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="font-semibold text-slate-900">Career Direction &amp; Future Progression</h2>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Career Direction</label>
          <textarea
            rows={2}
            value={profile.career_direction}
            onChange={(e) => setProfile({ ...profile, career_direction: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Future Study / Professional Goals</label>
          <textarea
            rows={2}
            value={profile.future_goals}
            onChange={(e) => setProfile({ ...profile, future_goals: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      </div>
    </form>
  );
}
