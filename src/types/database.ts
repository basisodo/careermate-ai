export type Qualification = {
  id: string;
  title: string;
  institution?: string;
  pathway: string;
  nqf_level?: string;
  completion_period: string;
  is_verified: boolean;
};

export type WorkExperience = {
  id: string;
  role_title: string;
  employer?: string;
  experience_type: string;
  duration_months: number;
  duration_confirmed: boolean;
  duties: string[];
};

export type CandidateProfile = {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  province: string;
  relocation_open: boolean;
  career_summary: string;
  career_direction: string;
  future_goals: string;
  qualifications: Qualification[];
  work_experience: WorkExperience[];
  skills: string[];
};

export type CandidateDocument = {
  id: string;
  file_name: string;
  document_type: "CV" | "Certificate" | "Transcript" | "ID" | "Other";
  mime_type: string;
  size_bytes: number;
  uploaded_at: string;
  is_verified: boolean;
};

export type ApplicationStatus =
  | "New vacancy"
  | "Shortlisted"
  | "Preparing documents"
  | "Ready for email submission"
  | "Email sent"
  | "Manual submission required"
  | "Manually submitted"
  | "Acknowledgement received"
  | "Interview invitation"
  | "Interview completed"
  | "Successful"
  | "Unsuccessful"
  | "Withdrawn"
  | "Failed submission";
