"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, qs } from "@/lib/api";
import type {
  AdminAssessment,
  AdminUser,
  AssessmentDetail,
  AssessmentSummary,
  AttemptDetail,
  AttemptResult,
  AuditLog,
  DashboardStats,
  Invitation,
  Me,
  MyAttempt,
  MyInvitation,
  Notification,
  Payment,
  Problem,
  ProblemSummary,
  Report,
  Role,
  Submission,
  SubmissionDetail,
  UserStatus,
} from "@/lib/types";

type Params = Record<string, string | number | boolean | undefined | null>;

export const keys = {
  me: ["me"] as const,
  problems: (p: Params) => ["problems", p] as const,
  problem: (id: string) => ["problems", "detail", id] as const,
  assessments: (p: Params) => ["assessments", p] as const,
  assessment: (id: string) => ["assessments", "detail", id] as const,
  invitations: (id: string, p: Params) => ["invitations", id, p] as const,
  myInvitations: (p: Params) => ["my-invitations", p] as const,
  myAttempts: (p: Params) => ["my-attempts", p] as const,
  attempt: (id: string) => ["attempt", id] as const,
  result: (id: string) => ["result", id] as const,
  submissions: (id: string, p: Params) => ["submissions", id, p] as const,
  submission: (id: string) => ["submission", id] as const,
  report: (id: string) => ["report", id] as const,
  payments: (p: Params) => ["payments", p] as const,
  notifications: (p: Params) => ["notifications", p] as const,
  admin: {
    stats: ["admin", "stats"] as const,
    users: (p: Params) => ["admin", "users", p] as const,
    assessments: (p: Params) => ["admin", "assessments", p] as const,
    payments: (p: Params) => ["admin", "payments", p] as const,
    audit: (p: Params) => ["admin", "audit", p] as const,
  },
};

const list = { placeholderData: keepPreviousData };

/* --------------------------------- Shared --------------------------------- */

export const useMe = () => useQuery({ queryKey: keys.me, queryFn: () => api.get<Me>("/users/me") });

export const useNotifications = (p: Params) =>
  useQuery({
    queryKey: keys.notifications(p),
    queryFn: () => api.envelope<{ items: Notification[]; unread: number }>(`/notifications${qs(p)}`),
    ...list,
  });

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    // Optimistic: flip the item and the unread counter immediately, roll back on failure.
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["notifications"] });
      const snapshot = qc.getQueriesData({ queryKey: ["notifications"] });
      qc.setQueriesData<{ data: { items: Notification[]; unread: number } }>(
        { queryKey: ["notifications"] },
        (old) => {
          if (!old?.data?.items) return old;
          const hit = old.data.items.some((n) => n.id === id && !n.isRead);
          return {
            ...old,
            data: {
              items: old.data.items.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
              unread: Math.max(0, old.data.unread - (hit ? 1 : 0)),
            },
          };
        },
      );
      return { snapshot };
    },
    onError: (err, _id, ctx) => {
      for (const [key, data] of ctx?.snapshot ?? []) qc.setQueryData(key, data);
      toast.error(err.message);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

/* --------------------------------- Company -------------------------------- */

export const useProblems = (p: Params) =>
  useQuery({ queryKey: keys.problems(p), queryFn: () => api.list<ProblemSummary>(`/problems${qs(p)}`), ...list });

export const useProblem = (id: string) =>
  useQuery({ queryKey: keys.problem(id), queryFn: () => api.get<Problem>(`/problems/${id}`) });

export const useAssessments = (p: Params) =>
  useQuery({
    queryKey: keys.assessments(p),
    queryFn: () => api.list<AssessmentSummary>(`/assessments${qs(p)}`),
    ...list,
  });

export const useAssessment = (id: string) =>
  useQuery({
    queryKey: keys.assessment(id),
    queryFn: () => api.get<AssessmentDetail>(`/assessments/${id}`),
    enabled: !!id,
  });

export const useInvitations = (id: string, p: Params) =>
  useQuery({
    queryKey: keys.invitations(id, p),
    queryFn: () => api.list<Invitation>(`/assessments/${id}/invitations${qs(p)}`),
    ...list,
  });

export const useSubmissions = (id: string, p: Params) =>
  useQuery({
    queryKey: keys.submissions(id, p),
    queryFn: () => api.list<Submission>(`/assessments/${id}/submissions${qs(p)}`),
    ...list,
  });

export const useSubmission = (attemptId: string) =>
  useQuery({
    queryKey: keys.submission(attemptId),
    queryFn: () => api.get<SubmissionDetail>(`/submissions/${attemptId}`),
  });

export const useReport = (id: string) =>
  useQuery({ queryKey: keys.report(id), queryFn: () => api.get<Report>(`/assessments/${id}/report`) });

export const usePayments = (p: Params) =>
  useQuery({ queryKey: keys.payments(p), queryFn: () => api.list<Payment>(`/payments${qs(p)}`), ...list });

/* -------------------------------- Candidate ------------------------------- */

export const useMyInvitations = (p: Params) =>
  useQuery({
    queryKey: keys.myInvitations(p),
    queryFn: () => api.list<MyInvitation>(`/invitations/mine${qs(p)}`),
    ...list,
  });

export const useMyAttempts = (p: Params) =>
  useQuery({
    queryKey: keys.myAttempts(p),
    queryFn: () => api.list<MyAttempt>(`/attempts/mine${qs(p)}`),
    ...list,
  });

export const useAttempt = (id: string) =>
  useQuery({
    queryKey: keys.attempt(id),
    queryFn: () => api.get<AttemptDetail>(`/attempts/${id}`),
    staleTime: Number.POSITIVE_INFINITY,
  });

export const useResult = (id: string) =>
  useQuery({ queryKey: keys.result(id), queryFn: () => api.get<AttemptResult>(`/attempts/${id}/result`) });

/* ---------------------------------- Admin --------------------------------- */

export const useAdminStats = () =>
  useQuery({ queryKey: keys.admin.stats, queryFn: () => api.get<DashboardStats>("/admin/dashboard-stats") });

export const useAdminUsers = (p: Params) =>
  useQuery({ queryKey: keys.admin.users(p), queryFn: () => api.list<AdminUser>(`/admin/users${qs(p)}`), ...list });

export const useAdminAssessments = (p: Params) =>
  useQuery({
    queryKey: keys.admin.assessments(p),
    queryFn: () => api.list<AdminAssessment>(`/admin/assessments${qs(p)}`),
    ...list,
  });

export const useAdminPayments = (p: Params) =>
  useQuery({
    queryKey: keys.admin.payments(p),
    queryFn: () => api.list<Payment>(`/admin/payments${qs(p)}`),
    ...list,
  });

export const useAuditLogs = (p: Params) =>
  useQuery({ queryKey: keys.admin.audit(p), queryFn: () => api.list<AuditLog>(`/admin/audit-logs${qs(p)}`), ...list });

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; role?: Role; status?: UserStatus }) =>
      v.role
        ? api.patch(`/admin/users/${v.id}/role`, { role: v.role })
        : api.patch(`/admin/users/${v.id}/status`, { status: v.status }),
    // Optimistic row update so role/status changes feel instant.
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: ["admin", "users"] });
      const snapshot = qc.getQueriesData({ queryKey: ["admin", "users"] });
      qc.setQueriesData<{ items: AdminUser[] }>({ queryKey: ["admin", "users"] }, (old) =>
        old
          ? {
              ...old,
              items: old.items.map((u) =>
                u.id === v.id ? { ...u, ...(v.role && { role: v.role }), ...(v.status && { status: v.status }) } : u,
              ),
            }
          : old,
      );
      return { snapshot };
    },
    onError: (err, _v, ctx) => {
      for (const [key, data] of ctx?.snapshot ?? []) qc.setQueryData(key, data);
      toast.error(err.message);
    },
    onSuccess: () => toast.success("User updated"),
    onSettled: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}
