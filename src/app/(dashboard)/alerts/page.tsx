import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { AlertsTable } from "@/components/alerts/alerts-table";

interface PageProps {
  searchParams: { severity?: string; status?: string; page?: string };
}

export default async function AlertsPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const member = await prisma.member.findFirst({ where: { userId: session.user.id } });
  if (!member) redirect("/onboarding");

  const page = Math.max(1, Number(searchParams.page ?? 1));
  const pageSize = 20;
  const skip = (page - 1) * pageSize;

  const where = {
    organizationId: member.organizationId,
    ...(searchParams.severity && { severity: searchParams.severity }),
    ...(searchParams.status && { status: searchParams.status }),
  };

  const [alerts, total] = await Promise.all([
    prisma.alert.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
      include: { asset: { select: { name: true } } },
    }),
    prisma.alert.count({ where }),
  ]);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Alerts" description="All security alerts across your organization" />
      <div className="flex-1 overflow-y-auto p-6">
        <AlertsTable alerts={alerts} total={total} page={page} pageSize={pageSize} />
      </div>
    </div>
  );
}
