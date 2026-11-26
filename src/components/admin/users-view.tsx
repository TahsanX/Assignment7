"use client";

import { Users } from "lucide-react";
import { type Column, DataTable } from "@/components/shared/data-table";
import { SearchInput, Toolbar, UrlSelect } from "@/components/shared/list-controls";
import { NativeSelect } from "@/components/shared/native-select";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useAdminUsers, useUpdateUser } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate } from "@/lib/format";
import type { AdminUser, Role } from "@/lib/types";
import { useSessionStore } from "@/store/session";

export function UsersView() {
  const { get, page } = useUrlState();
  const me = useSessionStore((s) => s.user);
  const params = {
    page,
    limit: 10,
    q: get("q"),
    role: get("role"),
    status: get("status"),
    sortBy: get("sortBy") || "createdAt",
    order: get("order") || "desc",
  };
  const { data, isPending } = useAdminUsers(params);
  const update = useUpdateUser();

  const columns: Column<AdminUser>[] = [
    {
      header: "User",
      cell: (u) => (
        <div className="min-w-40">
          <p className="font-medium">{u.name}</p>
          <p className="text-xs text-muted-foreground">{u.email}</p>
        </div>
      ),
    },
    {
      header: "Role",
      cell: (u) =>
        u.id === me?.id || !u.role ? (
          <StatusBadge value={u.role} />
        ) : (
          <NativeSelect
            aria-label={`Role for ${u.name}`}
            value={u.role}
            className="w-32"
            onChange={(e) => update.mutate({ id: u.id, role: e.target.value as Role })}
          >
            <option value="CANDIDATE">Candidate</option>
            <option value="COMPANY">Company</option>
            <option value="ADMIN">Admin</option>
          </NativeSelect>
        ),
    },
    { header: "Status", cell: (u) => <StatusBadge value={u.deletedAt ? "DELETED" : u.status} /> },
    { header: "Joined", cell: (u) => formatDate(u.createdAt), className: "hidden md:table-cell" },
    {
      header: "Actions",
      className: "text-right",
      cell: (u) =>
        u.id === me?.id ? (
          <span className="text-xs text-muted-foreground">You</span>
        ) : (
          <Button
            size="sm"
            variant={u.status === "ACTIVE" ? "destructive" : "outline"}
            onClick={() => update.mutate({ id: u.id, status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" })}
          >
            {u.status === "ACTIVE" ? "Suspend" : "Reactivate"}
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <Toolbar>
        <SearchInput placeholder="Search name or email" />
        <UrlSelect
          param="role"
          label="Role"
          options={[
            { value: "COMPANY", label: "Company" },
            { value: "CANDIDATE", label: "Candidate" },
            { value: "ADMIN", label: "Admin" },
          ]}
        />
        <UrlSelect
          param="status"
          label="Status"
          options={[
            { value: "ACTIVE", label: "Active" },
            { value: "SUSPENDED", label: "Suspended" },
          ]}
        />
        <UrlSelect
          param="sortBy"
          label="Sort"
          allLabel={null}
          options={[
            { value: "createdAt", label: "Newest" },
            { value: "name", label: "Name" },
            { value: "email", label: "Email" },
          ]}
        />
      </Toolbar>
      <DataTable
        columns={columns}
        rows={data?.items}
        loading={isPending}
        rowKey={(u) => u.id}
        empty={{ title: "No users match these filters", description: "Try clearing the search or filters.", icon: Users }}
      />
      <Pagination meta={data?.meta} />
    </div>
  );
}
