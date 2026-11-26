"use client";

import { Bell, CheckCheck, CreditCard, Mail, Megaphone } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { UrlSelect } from "@/components/shared/list-controls";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarkNotificationRead, useNotifications } from "@/hooks/queries";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Bell> = { PAYMENT: CreditCard, INVITATION: Mail, RESULT: Megaphone };

export function NotificationsView() {
  const { get, page } = useUrlState();
  const { data, isPending } = useNotifications({ page, limit: 15, unread: get("unread") || undefined });
  const markRead = useMarkNotificationRead();
  const items = data?.data.items;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <UrlSelect param="unread" label="Show" allLabel="All" options={[{ value: "true", label: "Unread only" }]} />
        {data && <span className="text-sm text-muted-foreground">{data.data.unread} unread</span>}
      </div>
      {isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : items?.length ? (
        <ul className="space-y-2">
          {items.map((n) => {
            const Icon = ICONS[n.type] ?? Bell;
            return (
              <li key={n.id}>
                <Card className={cn(!n.isRead && "border-primary/40 bg-primary/5")}>
                  <CardContent className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm", !n.isRead && "font-semibold")}>{n.title}</p>
                      <p className="text-sm text-muted-foreground">{n.message}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDate(n.createdAt, true)}</p>
                    </div>
                    {!n.isRead && (
                      <Button size="sm" variant="ghost" onClick={() => markRead.mutate(n.id)} aria-label={`Mark "${n.title}" as read`}>
                        <CheckCheck /> <span className="hidden sm:inline">Mark read</span>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="You're all caught up" description="New invitations, payments and results show up here." icon={Bell} />
      )}
      <Pagination meta={data?.meta} />
    </div>
  );
}
