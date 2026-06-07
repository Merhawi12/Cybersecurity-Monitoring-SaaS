import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

type Alert = {
  id: string;
  title: string;
  severity: string;
  status: string;
  category: string;
  createdAt: Date;
  asset: { name: string } | null;
};

function severityVariant(s: string): "critical" | "high" | "medium" | "low" | "info" {
  const map: Record<string, "critical" | "high" | "medium" | "low" | "info"> = {
    CRITICAL: "critical", HIGH: "high", MEDIUM: "medium", LOW: "low",
  };
  return map[s] ?? "info";
}

export function AlertFeed({ alerts }: { alerts: Alert[] }) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-2 flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">Recent Alerts</CardTitle>
        <Link href="/dashboard/alerts" className="text-xs text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-0">
        {alerts.length === 0 ? (
          <p className="text-sm text-muted-foreground p-6 text-center">No alerts yet</p>
        ) : (
          <ul className="divide-y divide-border">
            {alerts.map((alert) => (
              <li key={alert.id} className="px-6 py-3 hover:bg-accent/30 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {alert.asset?.name ?? "Unknown asset"} · {alert.category}
                    </p>
                  </div>
                  <Badge variant={severityVariant(alert.severity)} className="shrink-0">
                    {alert.severity}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{formatDate(alert.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
