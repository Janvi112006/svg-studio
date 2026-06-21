export function ProjectCardSkeleton() {
  return (
    <div className="h-32 animate-pulse rounded-lg border border-border bg-muted/40" />
  );
}

export function ProjectGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <ProjectCardSkeleton key={i} />
      ))}
    </div>
  );
}
