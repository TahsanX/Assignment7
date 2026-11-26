"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// Recharts is large; split it into its own chunk that loads only on chart pages.
export const BarChartCard = dynamic(() => import("./bar-chart-card").then((m) => m.BarChartCard), {
  ssr: false,
  loading: () => <Skeleton className="h-[22rem] rounded-xl" />,
});
