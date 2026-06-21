export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-1">
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
    </div>
  );
}
