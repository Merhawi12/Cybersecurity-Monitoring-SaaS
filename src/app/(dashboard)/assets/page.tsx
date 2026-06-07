import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { AssetsGrid } from "@/components/assets/assets-grid";

export default async function AssetsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const member = await prisma.member.findFirst({ where: { userId: session.user.id } });
  if (!member) redirect("/onboarding");

  const assets = await prisma.asset.findMany({
    where: { organizationId: member.organizationId },
    orderBy: { riskScore: "desc" },
    include: {
      _count: { select: { alerts: true, events: true } },
    },
  });

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Asset Inventory" description="Track and monitor all your infrastructure" />
      <div className="flex-1 overflow-y-auto p-6">
        <AssetsGrid assets={assets} orgId={member.organizationId} />
      </div>
    </div>
  );
}
