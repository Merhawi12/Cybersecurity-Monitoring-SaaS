"use client";

import { useAlertStream } from "@/hooks/use-alert-stream";
import { Badge } from "@/components/ui/badge";
import { Activity } from "lucide-react";

type BadgeVariant = "critical" | "high" | "medium" | "low" | "info";

const severityVariant: Record<string, BadgeVariant> = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
};

export function LiveAlertTicker() {
  const { alerts, connected } = useAlertStream({ maxBuffer: 5 });

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-card border border-border rounded-lg text-sm">
      <div className="flex items-center gap-1.5 shrink-0">
        <span className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-green-400 animate-pulse" : "bg-gray-500"}`} />
        <Activity className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{connected ? "Live" : "Connecting..."}</span>
      </div>

      <div className="flex-1 overflow-hidden">
        {alerts.length === 0 ? (
          <span className="text-xs text-muted-foreground">Waiting for alerts...</span>
        ) : (
          <div className="flex items-center gap-2 animate-in slide-in-from-left">
            <Badge variant={severityVariant[alerts[0].severity] ?? "info"}>
              {alerts[0].severity}
            </Badge>
            <span className="text-xs truncate">{alerts[0].title}</span>
          </div>
        )}
      </div>

      {alerts.length > 0 && (
        <span className="text-xs text-muted-foreground shrink-0">+{alerts.length} new</span>
      )}
    </div>
  );
}
