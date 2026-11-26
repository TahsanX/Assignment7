import { Skeleton } from "@/components/ui/skeleton";

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-16 sm:px-6">
      <Skeleton className="mx-auto h-10 w-2/3" />
      <Skeleton className="mx-auto h-5 w-1/2" />
      <div className="grid gap-4 pt-8 md:grid-cols-3">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    </div>
  );
}
