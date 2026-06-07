import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Download } from "lucide-react";

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const member = await prisma.member.findFirst({ where: { userId: session.user.id } });
  if (!member) redirect("/onboarding");

  const orgId = member.organizationId;

  const [bySeverity, byCategory, byStatus] = await Promise.all([
    prisma.alert.groupBy({
      by: ["severity"],
      where: { organizationId: orgId },
      _count: true,
      orderBy: { _count: { severity: "desc" } },
    }),
    prisma.alert.groupBy({
      by: ["category"],
      where: { organizationId: orgId },
      _count: true,
      orderBy: { _count: { category: "desc" } },
      take: 10,
    }),
    prisma.alert.groupBy({
      by: ["status"],
      where: { organizationId: orgId },
      _count: true,
    }),
  ]);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Reports" description="Security analytics and compliance summaries" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* By Severity */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Alerts by Severity</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {bySeverity.map((r) => (
                  <li key={r.severity} className="flex items-center justify-between text-sm">
                    <Badge variant={r.severity.toLowerCase() as "critical" | "high" | "medium" | "low" | "info"}>
                      {r.severity}
                    </Badge>
                    <span className="font-mono">{r._count}</span>
                  </li>
                ))}
                {bySeverity.length === 0 && (
                  <li className="text-muted-foreground text-sm">No data</li>
                )}
              </ul>
            </CardContent>
          </Card>

          {/* By Status */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Alerts by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {byStatus.map((r) => (
                  <li key={r.status} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{r.status.replace("_", " ")}</span>
                    <span className="font-mono">{r._count}</span>
                  </li>
                ))}
                {byStatus.length === 0 && (
                  <li className="text-muted-foreground text-sm">No data</li>
                )}
              </ul>
            </CardContent>
          </Card>

          {/* Top Categories */}
          <Card className="md:col-span-2">
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm">Top Attack Categories</CardTitle>
              <button className="flex items-center gap-1.5 text-xs text-primary hover:underline">
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {byCategory.map((r) => {
                  const max = byCategory[0]?._count ?? 1;
                  const pct = Math.round((r._count / max) * 100);
                  return (
                    <div key={r.category} className="flex items-center gap-3 text-sm">
                      <span className="w-40 truncate text-muted-foreground">{r.category}</span>
                      <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-primary/60 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-8 text-right font-mono text-xs">{r._count}</span>
                    </div>
                  );
                })}
                {byCategory.length === 0 && (
                  <p className="text-muted-foreground text-sm">No data yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Placeholder for PDF export */}
        <Card className="border-dashed border-border/50">
          <CardContent className="p-8 flex flex-col items-center text-center gap-3">
            <FileText className="w-8 h-8 text-muted-foreground/40" />
            <p className="text-sm font-medium">Compliance Reports</p>
            <p className="text-xs text-muted-foreground max-w-sm">
              Generate PDF compliance summaries (SOC 2, ISO 27001) — coming with Pro plan.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
