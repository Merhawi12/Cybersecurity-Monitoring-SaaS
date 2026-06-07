import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { IncidentsList } from "@/components/incidents/incidents-list";

export default async function IncidentsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const member = await prisma.member.findFirst({ where: { userId: session.user.id } });
  if (!member) redirect("/onboarding");

  const incidents = await prisma.incident.findMany({
    where: { organizationId: member.organizationId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { alerts: true } },
    },
  });

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Incidents" description="Manage and track security incidents" />
      <div className="flex-1 overflow-y-auto p-6">
        <IncidentsList incidents={incidents} orgId={member.organizationId} />
      </div>
    </div>
  );
}
