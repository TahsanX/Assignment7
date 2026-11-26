import {
  BarChart3,
  Bell,
  BookOpenCheck,
  ClipboardList,
  CreditCard,
  FileClock,
  History,
  LayoutDashboard,
  Library,
  Mail,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Role } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const NAV: Record<Role, NavItem[]> = {
  ADMIN: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/assessments", label: "Moderation", icon: ShieldCheck },
    { href: "/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/admin/audit-logs", label: "Audit logs", icon: FileClock },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ],
  COMPANY: [
    { href: "/company", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/company/assessments", label: "Assessments", icon: ClipboardList },
    { href: "/company/problems", label: "Problem bank", icon: Library },
    { href: "/company/payments", label: "Billing", icon: CreditCard },
    { href: "/company/profile", label: "Company profile", icon: UserCog },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ],
  CANDIDATE: [
    { href: "/candidate", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/candidate/invitations", label: "Invitations", icon: Mail },
    { href: "/candidate/attempts", label: "My attempts", icon: History },
    { href: "/candidate/profile", label: "Profile", icon: UserCog },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ],
};

export const ROLE_LABEL: Record<Role, { label: string; icon: LucideIcon }> = {
  ADMIN: { label: "Administrator", icon: ShieldCheck },
  COMPANY: { label: "Hiring company", icon: BarChart3 },
  CANDIDATE: { label: "Candidate", icon: BookOpenCheck },
};
