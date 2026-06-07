"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, statusColor } from "@/lib/utils";
import { Plus, AlertTriangle, Clock, CheckCircle2 } from "lucide-react";

type Incident = {
  id: string;
  title: string;
  severity: string;
  status: string;
  createdAt: Date;
  resolvedAt: Date | null;
  _count: { alerts: number };
};

function severityVariant(s: string): "critical" | "high" | "medium" | "low" | "info" {
  const map: Record<string, "critical" | "high" | "medium" | "low" | "info"> = {
    CRITICAL: "critical", HIGH: "high", MEDIUM: "medium", LOW: "low",
  };
  return map[s] ?? "info";
}

function statusIcon(s: string) {
  if (s === "RESOLVED" || s === "CLOSED") return <CheckCircle2 className="w-4 h-4 text-green-400" />;
  if (s === "INVESTIGATING" || s === "CONTAINED") return <Clock className="w-4 h-4 text-yellow-400" />;
  return <AlertTriangle className="w-4 h-4 text-red-400" />;
}

export function IncidentsList({ incidents, orgId }: { incidents: Incident[]; orgId: string }) {
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSeverity, setNewSeverity] = useState("HIGH");

  const filtered = incidents.filter((i) =>
    i.title.toLowerCase().includes(search.toLowerCase())
  );

  async function createIncident() {
    if (!newTitle.trim()) return;
    await fetch("/api/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle, severity: newSeverity, organizationId: orgId }),
    });
    setCreating(false);
    setNewTitle("");
    window.location.reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Input
          placeholder="Search incidents..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Button onClick={() => setCreating(true)} size="sm">
          <Plus className="w-4 h-4 mr-1.5" />
          New Incident
        </Button>
      </div>

      {creating && (
        <Card className="p-4 space-y-3 border-primary/30">
          <h3 className="text-sm font-medium">Create Incident</h3>
          <Input
            placeholder="Incident title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <div className="flex items-center gap-2">
            {["CRITICAL", "HIGH", "MEDIUM", "LOW"].map((s) => (
              <button
                key={s}
                onClick={() => setNewSeverity(s)}
                className={`px-3 py-1 rounded text-xs font-medium border transition-colors ${
                  newSeverity === s
                    ? severityVariant(s) === "critical" ? "bg-red-500/20 border-red-500/30 text-red-400"
                    : severityVariant(s) === "high" ? "bg-orange-500/20 border-orange-500/30 text-orange-400"
                    : severityVariant(s) === "medium" ? "bg-yellow-500/20 border-yellow-500/30 text-yellow-400"
                    : "bg-green-500/20 border-green-500/30 text-green-400"
                    : "border-border text-muted-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={createIncident}>Create</Button>
            <Button size="sm" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground text-sm">No incidents found</Card>
        ) : (
          filtered.map((inc) => (
            <Card key={inc.id} className="p-4 hover:border-border/80 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  {statusIcon(inc.status)}
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{inc.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {inc._count.alerts} alert{inc._count.alerts !== 1 ? "s" : ""} ·{" "}
                      Opened {formatDate(inc.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={severityVariant(inc.severity)}>{inc.severity}</Badge>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor(inc.status)}`}>
                    {inc.status.replace("_", " ")}
                  </span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
