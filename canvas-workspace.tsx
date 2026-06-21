import Link from "next/link";
import { appNavItems } from "@/config/site";
import { cn } from "@/lib/utils/cn";

/**
 * Server Component — static nav shell, no client state needed here.
 * Active-link highlighting can be added once a client wrapper is needed;
 * kept server-rendered for now to minimize shipped JS.
 */
export function Sidebar() {
  return (
    <aside className="hidden w-56 flex-col border-r border-border bg-card md:flex">
      <div className="flex h-14 items-center px-4">
        <span className="text-sm font-semibold tracking-tight">SVG Studio</span>
      </div>
      <nav className="flex flex-col gap-1 px-2 py-2">
        {appNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground",
              "hover:bg-accent hover:text-accent-foreground",
            )}
          >
            {item.title}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
