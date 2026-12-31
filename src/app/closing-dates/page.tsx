import { CalendarClock } from "lucide-react";

export default function ClosingDatesPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upcoming Closing Dates</h1>
        <p className="text-sm text-slate-600 mt-1">
          Monitor open vacancies sorted by closing date so you never miss a deadline.
        </p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm space-y-2">
        <CalendarClock className="w-8 h-8 text-blue-600 mx-auto" />
        <p className="text-sm text-slate-600">
          No upcoming closing dates recorded yet. Run Vacancy Discovery in <strong>Find Jobs</strong> to populate deadlines.
        </p>
      </div>
    </div>
  );
}
