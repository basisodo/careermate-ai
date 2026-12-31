import { MessageSquare } from "lucide-react";

export default function InterviewPrepPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interview Preparation</h1>
        <p className="text-sm text-slate-600 mt-1">
          Track scheduled interviews and prepare for South African finance &amp; accounting interviews.
        </p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm space-y-2">
        <MessageSquare className="w-8 h-8 text-blue-600 mx-auto" />
        <p className="text-sm text-slate-600">
          No interviews scheduled yet. When an application moves to <strong>Interview invitation</strong>, preparation notes will appear here.
        </p>
      </div>
    </div>
  );
}
