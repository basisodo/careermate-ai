import { CandidateProfile } from "@/types/database";

export const INITIAL_CANDIDATE_PROFILE: CandidateProfile = {
  id: "local-profile-1",
  full_name: "S. Sodo",
  email: "",
  phone: "",
  province: "Gauteng",
  relocation_open: true,
  career_summary:
    "Detail-oriented Financial Management graduate (National N Diploma, TVET/NATED N6 pathway) with practical Work Integrated Learning (WIL) / in-service training experience in financial administration, accounts payable/receivable, budgeting, bank reconciliations, and financial reporting.",
  career_direction: "Finance and accounting first; related administration opportunities may also be included.",
  future_goals: "Interested in future Advanced Diploma in Financial Management and CIMA progression.",
  qualifications: [
    {
      id: "qual-1",
      title: "National N Diploma Certificate in Financial Management",
      institution: "TVET College",
      pathway: "TVET / NATED N6",
      nqf_level: "NQF Level 6",
      completion_period: "2024–2026",
      is_verified: true,
    },
  ],
  work_experience: [
    {
      id: "exp-1",
      role_title: "Financial Management Work Integrated Learning / In-Service Trainee",
      employer: "Specify Employer",
      experience_type: "WIL / In-service Training",
      duration_months: 12,
      duration_confirmed: false, // Must be confirmed by user (12+ months vs 24 months) before final documents
      duties: [
        "Financial administration",
        "Accounts payable and accounts receivable",
        "Budgeting and financial reporting",
        "Bank reconciliations",
        "Accounting systems",
        "Microsoft Excel",
        "General finance and accounting administration",
      ],
    },
  ],
  skills: [
    "Financial administration",
    "Accounts payable",
    "Accounts receivable",
    "Budgeting",
    "Financial reporting",
    "Bank reconciliations",
    "Accounting systems",
    "Microsoft Excel",
    "General finance & accounting administration",
  ],
};
