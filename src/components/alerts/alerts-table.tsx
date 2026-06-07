"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, severityColor, statusColor } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";

type Alert = {
  id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  sourceIp: string | null;
  createdAt: Date;
  asset: { name: string } | null;
};

const SEVERITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"];
const STATUSES = ["OPEN", "INVESTIGATING", "RESOLVED", "FALSE_POSITIVE"];

function severityVariant(s: string): "critical" | "high" | "medium" | "low" | "info" {
  const map: Record<string, "critical" | "high" | "medium" | "low" | "info"> = {
    CRITICAL: "critical", HIGH: "high", MEDIUM: "medium", LOW: "low",
  };
  return map[s] ?? "info";
}

interface AlertsTableProps {
  alerts: Alert[];
  total: number;
  page: number;
  pageSize: number;
}

export function AlertsTable({ alerts, total, page, pageSize }: AlertsTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function setParam(key: string, value: string | null) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value); else p.delete(key);
    p.delete("page");
    router.push(`${pathname}?${p.toString()}`);
  }

  function setPage(p: number) {
    const sp = new URLSearchParams(params.toString());
    sp.set("page", String(p));
    router.push(`${pathname}?${sp.toString()}`);
  }

  const totalPages = Math.ceil(total / pageSize);
  const activeSeverity = params.get("severity");
  const activeStatus = params.get("status");

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Filter className="w-3.5 h-3.5" />
          Severity:
        </div>
        {SEVERITIES.map((s) => (
          <button
            key={s}
            onClick={() => setParam("severity", activeSeverity === s ? null : s)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              activeSeverity === s ? severityColor(s) : "border-border text-muted-foreground hover:border-primary/40"
            }`}
          >
            {s}
          </button>
        ))}
        <div className="ml-4 flex items-center gap-1.5 text-sm text-muted-foreground">Status:</div>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setParam("status", activeStatus === s ? null : s)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              activeStatus === s ? statusColor(s) + " border-current" : "border-border text-muted-foreground hover:border-primary/40"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
        {(activeSeverity || activeStatus) && (
          <button
            onClick={() => { setParam("severity", null); setParam("status", null); }}
            className="ml-2 text-xs text-muted-foreground hover:text-foreground underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Alert", "Severity", "Status", "Category", "Asset", "Source IP", "Time"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    No alerts found
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-accent/20 transition-colors">
                    <td className="px-4 py-3 font-medium max-w-xs truncate">{alert.title}</td>
                    <td className="px-4 py-3">
                      <Badge variant={severityVariant(alert.severity)}>{alert.severity}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor(alert.status)}`}>
                        {alert.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{alert.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{alert.asset?.name ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{alert.sourceIp ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(alert.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}</span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="px-2">{page} / {totalPages}</span>
            <Button variant="ghost" size="icon" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
