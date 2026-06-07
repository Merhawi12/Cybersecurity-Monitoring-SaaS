import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Topbar } from "@/components/dashboard/topbar";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { AlertFeed } from "@/components/dashboard/alert-feed";
import { ThreatChart } from "@/components/dashboard/threat-chart";
import { LiveAlertTicker } from "@/components/dashboard/live-alert-ticker";
import { redirect } from "next/navigation";

function buildAlertsByDay(alerts: { createdAt: Date }[]) {
  const counts: Record<string, number> = {};
  const now = new Date();
  // Pre-fill last 7 days with 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    counts[key] = 0;
  }
  for (const a of alerts) {
    const key = a.createdAt.toISOString().slice(0, 10);
    if (key in counts) counts[key]++;
  }
  return Object.entries(counts).map(([day, alerts]) => ({ day, alerts }));
}

async function getDashboardData(orgId: string) {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalAlerts,
    openAlerts,
    criticalAlerts,
    openIncidents,
    totalAssets,
    recentAlerts,
    last7DaysAlerts,
  ] = await Promise.all([
    prisma.alert.count({ where: { organizationId: orgId } }),
    prisma.alert.count({ where: { organizationId: orgId, status: "OPEN" } }),
    prisma.alert.count({ where: { organizationId: orgId, severity: "CRITICAL", status: "OPEN" } }),
    prisma.incident.count({ where: { organizationId: orgId, status: { in: ["OPEN", "INVESTIGATING"] } } }),
    prisma.asset.count({ where: { organizationId: orgId } }),
    prisma.alert.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { asset: { select: { name: true } } },
    }),
    prisma.alert.findMany({
      where: { organizationId: orgId, createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    }),
  ]);

  return {
    totalAlerts, openAlerts, criticalAlerts, openIncidents, totalAssets,
    recentAlerts,
    alertsByDay: buildAlertsByDay(last7DaysAlerts),
  };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id },
    include: { organization: true },
  });

  if (!member) redirect("/onboarding");

  const data = await getDashboardData(member.organizationId);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar
        title="Security Dashboard"
        description={`${member.organization.name} — Real-time threat monitoring`}
      />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <LiveAlertTicker />
        <KpiCards
          totalAlerts={data.totalAlerts}
          openAlerts={data.openAlerts}
          criticalAlerts={data.criticalAlerts}
          openIncidents={data.openIncidents}
          totalAssets={data.totalAssets}
        />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <ThreatChart data={data.alertsByDay} />
          </div>
          <div className="lg:col-span-2">
            <AlertFeed alerts={data.recentAlerts} />
          </div>
        </div>
      </div>
    </div>
  );
}
