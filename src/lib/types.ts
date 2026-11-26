export type Role = "ADMIN" | "COMPANY" | "CANDIDATE";
export type UserStatus = "ACTIVE" | "SUSPENDED";
export type ProblemType = "MCQ" | "WRITTEN" | "CODING";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type AssessmentStatus = "DRAFT" | "PENDING_PAYMENT" | "PUBLISHED" | "CLOSED";
export type InvitationStatus = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
export type AttemptStatus = "IN_PROGRESS" | "SUBMITTED" | "EXPIRED" | "EVALUATED";
export type PaymentStatus = "INITIATED" | "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED";

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Meta;
  errors?: { field?: string; message: string }[];
}

export interface Paginated<T> {
  items: T[];
  meta: Meta;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface CompanyProfile {
  companyName: string;
  website: string | null;
  description: string | null;
  logoUrl: string | null;
}

export interface CandidateProfile {
  headline: string | null;
  skills: string[];
  github: string | null;
  resumeUrl: string | null;
  avatarUrl: string | null;
}

export interface Me {
  id: string;
  email: string;
  name: string;
  role: Role | null;
  status: UserStatus;
  createdAt: string;
  companyProfile: CompanyProfile | null;
  candidateProfile: CandidateProfile | null;
}

export interface McqOption {
  id: string;
  text: string;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  hidden?: boolean;
}

export interface ProblemSummary {
  id: string;
  type: ProblemType;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  points: number;
  createdAt: string;
}

export interface Problem extends ProblemSummary {
  body: string;
  options: McqOption[] | null;
  correctAnswer: string[] | null;
  testCases: TestCase[] | null;
}

export interface CompanyRef {
  name: string;
  companyProfile: { companyName: string; logoUrl: string | null } | null;
}

export interface AssessmentSummary {
  id: string;
  title: string;
  description: string | null;
  durationMins: number;
  passMarks: number;
  status: AssessmentStatus;
  startsAt: string | null;
  endsAt: string | null;
  candidateSlots: number;
  maxAttempts: number;
  createdAt: string;
  company?: CompanyRef;
  _count: { problems: number; invitations: number; attempts: number };
}

export interface AssessmentDetail extends Omit<AssessmentSummary, "_count" | "company"> {
  companyId: string;
  resultsReleased: boolean;
  moderationNote: string | null;
  price?: number;
  totalPoints?: number;
  questionCount?: number;
  problems?: {
    order: number;
    points: number;
    problem: Pick<ProblemSummary, "id" | "title" | "type" | "difficulty" | "tags">;
  }[];
  _count?: { invitations: number; attempts: number };
  company?: CompanyRef;
}

export interface Invitation {
  id: string;
  email: string;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
  candidate?: { id: string; name: string; email: string } | null;
}

export interface MyInvitation {
  id: string;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
  assessment: {
    id: string;
    title: string;
    durationMins: number;
    status: AssessmentStatus;
    endsAt: string | null;
  };
}

export interface AnswerResponse {
  selected?: string[];
  text?: string;
  language?: string;
  code?: string;
}

export interface AttemptQuestion {
  id: string;
  type: ProblemType;
  title: string;
  body: string;
  difficulty: Difficulty;
  points: number;
  options?: McqOption[];
  sampleTestCases?: { input: string; expectedOutput: string }[];
  savedResponse: AnswerResponse | null;
}

export interface AttemptDetail {
  attemptId: string;
  assessmentId: string;
  status: AttemptStatus;
  startedAt: string;
  deadlineAt: string;
  submittedAt: string | null;
  timeLeftSeconds?: number;
  questions?: AttemptQuestion[];
}

export interface MyAttempt {
  id: string;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  deadlineAt: string;
  assessment: { id: string; title: string; resultsReleased: boolean };
}

export interface AttemptResult {
  attemptId: string;
  assessment: string;
  status: AttemptStatus;
  submittedAt: string | null;
  message?: string;
  score?: number | null;
  totalPoints?: number | null;
  passMarks?: number;
  passed?: boolean | null;
  breakdown?: {
    problemId: string;
    title: string;
    type: ProblemType;
    score: number | null;
    feedback: string | null;
  }[];
}

export interface Submission {
  id: string;
  status: AttemptStatus;
  score: number | null;
  totalPoints: number | null;
  passed: boolean | null;
  startedAt: string;
  submittedAt: string | null;
  candidate: { id: string; name: string; email: string };
}

export interface SubmissionDetail extends Submission {
  assessment: { id: string; title: string; passMarks: number };
  events: { type: string; detail?: string; at?: string }[];
  answers: {
    id: string;
    response: AnswerResponse | null;
    autoScore: number | null;
    manualScore: number | null;
    feedback: string | null;
    maxPoints: number;
    problem: Problem;
  }[];
}

export interface Report {
  assessment: { id: string; title: string; passMarks: number };
  funnel: {
    invited: number;
    attempted: number;
    completed: number;
    evaluated: number;
    completionRate: number;
  };
  attemptsByStatus: Partial<Record<AttemptStatus, number>>;
  scores: {
    average: number;
    median: number;
    highest: number;
    lowest: number;
    passRate: number;
    averageTimeMinutes: number;
  };
  perProblem: {
    problemId: string;
    title: string;
    type: ProblemType;
    difficulty: Difficulty;
    maxPoints: number;
    responses: number;
    averageScore: number;
    fullMarksRate: number;
  }[];
  leaderboard: {
    rank: number;
    candidate: { id: string; name: string; email: string };
    score: number;
    totalPoints: number | null;
    passed: boolean | null;
  }[];
}

export interface Payment {
  id: string;
  assessmentId?: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  invoiceNumber: string;
  statusMessage?: string | null;
  paidAt: string | null;
  createdAt: string;
  assessment: { id: string; title: string; status?: AssessmentStatus };
  company?: { id: string; name: string; email: string };
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role | null;
  status: UserStatus;
  onboarded: boolean;
  createdAt: string;
  deletedAt: string | null;
}

export interface AdminAssessment {
  id: string;
  title: string;
  status: AssessmentStatus;
  candidateSlots: number;
  moderationNote: string | null;
  createdAt: string;
  deletedAt: string | null;
  company: { id: string; name: string; email: string };
  _count: { problems: number; attempts: number; invitations: number };
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  before: unknown;
  after: unknown;
  ip: string | null;
  createdAt: string;
  actor: { id: string; name: string; email: string; role: Role | null } | null;
}

export interface DashboardStats {
  usersByRole: Record<string, number>;
  assessmentsByStatus: Record<string, number>;
  attemptsByStatus: Record<string, number>;
  problems: number;
  revenue: { total: number; payments: number };
  last7Days: { signups: number; attemptsStarted: number };
}

export interface PublicStats {
  companies: number;
  candidates: number;
  assessments: number;
  completedAttempts: number;
}
