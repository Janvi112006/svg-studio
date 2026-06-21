import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind class names, resolving conflicts (e.g. "p-2 p-4" -> "p-4").
 * Used by every ShadCN UI component — required alias target in components.json.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
