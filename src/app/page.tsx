import Link from "next/link";
import {
  Search,
  Sparkles,
  FileText,
  Send,
  ClipboardList,
  Clock,
  MessageSquare,
  CalendarClock,
  AlertTriangle,
  ArrowRight,
  Database,
  Mail,
  Cpu,
} from "lucide-react";

const KPI_CARDS = [
  { label: "Total Vacancies Discovered", value: "0", icon: Search, color: "text-blue-600 bg-blue-50" },
  { label: "Strong Job Matches (75%+)", value: "0", icon: Sparkles, color: "text-indigo-600 bg-indigo-50" },
  { label: "Applications Prepared", value: "0", icon: FileText, color: "text-sky-600 bg-sky-50" },
  { label: "Emails Successfully Sent", value: "0", icon: Send, color: "text-emerald-600 bg-emerald-50" },
  { label: "Manual Portals Awaiting Action", value: "0", icon: ClipboardList, color: "text-amber-600 bg-amber-50" },
  { label: "Awaiting Responses", value: "0", icon: Clock, color: "text-slate-600 bg-slate-100" },
  { label: "Interviews", value: "0", icon: MessageSquare, color: "text-purple-600 bg-purple-50" },
  { label: "Upcoming Closing Dates", value: "0", icon: CalendarClock, color: "text-orange-600 bg-orange-50" },
  { label: "Failed Applications", value: "0", icon: AlertTriangle, color: "text-rose-600 bg-rose-50" },
];

export default function DashboardPage() {
  const supabaseReady = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-id")
  );
  const openaiReady = Boolean(process.env.OPENAI_API_KEY);
  const gmailReady = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Phase 1 Foundation — Candidate Profile, Document Upload &amp; Integration Status
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Review My Profile <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Integration Setup Status */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
          System &amp; Integration Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <Database className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-slate-900">Supabase (DB, Auth, Storage)</p>
              <p className={`text-xs mt-0.5 font-medium ${supabaseReady ? "text-emerald-600" : "text-amber-600"}`}>
                {supabaseReady ? "Connected" : "Setup Required (.env.local)"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <Cpu className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-slate-900">OpenAI API (Matching &amp; Docs)</p>
              <p className={`text-xs mt-0.5 font-medium ${openaiReady ? "text-emerald-600" : "text-amber-600"}`}>
                {openaiReady ? "Configured" : "Setup Required (Phase 3–4)"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <Mail className="w-5 h-5 text-sky-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-slate-900">Gmail OAuth 2.0</p>
              <p className={`text-xs mt-0.5 font-medium ${gmailReady ? "text-emerald-600" : "text-amber-600"}`}>
                {gmailReady ? "Configured" : "Setup Required (Phase 5)"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {KPI_CARDS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{kpi.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${kpi.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/profile"
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-blue-300 transition-colors group"
        >
          <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 flex items-center justify-between">
            1. Confirm Candidate Profile &amp; WIL Duration
            <ArrowRight className="w-4 h-4" />
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Review your National N Diploma in Financial Management, confirm your exact WIL / in-service training duration (12+ vs 24 months), and edit skills.
          </p>
        </Link>
        <Link
          href="/documents"
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-blue-300 transition-colors group"
        >
          <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 flex items-center justify-between">
            2. Upload CV, Certificates &amp; Transcripts
            <ArrowRight className="w-4 h-4" />
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Upload your existing CV, N4–N6 Academic Transcript, National N Diploma, Matric Certificate, and ID/Driver&apos;s Licence.
          </p>
        </Link>
      </div>
    </div>
  );
}
