import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function severityColor(severity: string) {
  switch (severity) {
    case "CRITICAL": return "text-red-500 bg-red-500/10 border-red-500/20";
    case "HIGH":     return "text-orange-500 bg-orange-500/10 border-orange-500/20";
    case "MEDIUM":   return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
    case "LOW":      return "text-green-500 bg-green-500/10 border-green-500/20";
    default:         return "text-blue-500 bg-blue-500/10 border-blue-500/20";
  }
}

export function statusColor(status: string) {
  switch (status) {
    case "OPEN":          return "text-red-400 bg-red-400/10";
    case "INVESTIGATING": return "text-yellow-400 bg-yellow-400/10";
    case "RESOLVED":      return "text-green-400 bg-green-400/10";
    case "FALSE_POSITIVE":return "text-gray-400 bg-gray-400/10";
    case "CONTAINED":     return "text-blue-400 bg-blue-400/10";
    case "CLOSED":        return "text-gray-400 bg-gray-400/10";
    default:              return "text-gray-400 bg-gray-400/10";
  }
}

export function generateSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
