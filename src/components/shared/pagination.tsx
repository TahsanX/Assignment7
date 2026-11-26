"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUrlState } from "@/hooks/use-url-state";
import type { Meta } from "@/lib/types";

export function Pagination({ meta }: { meta: Meta | undefined }) {
  const { set } = useUrlState();
  if (!meta || meta.total === 0) return null;
  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-2 text-sm">
      <p className="text-muted-foreground">
        {from}–{to} of {meta.total}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={meta.page <= 1}
          onClick={() => set({ page: meta.page - 1 === 1 ? null : meta.page - 1 }, false)}
          aria-label="Previous page"
        >
          <ChevronLeft /> Prev
        </Button>
        <span className="tabular-nums">
          {meta.page} / {Math.max(1, meta.totalPages)}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={meta.page >= meta.totalPages}
          onClick={() => set({ page: meta.page + 1 }, false)}
          aria-label="Next page"
        >
          Next <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}
