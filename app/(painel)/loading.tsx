import { Skeleton } from "@/components/ui/skeleton";

export default function Carregando() {
  return (
    <div role="status" aria-label="Carregando" className="space-y-6">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-24 w-full" />
      {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 w-full" />)}
    </div>
  );
}
