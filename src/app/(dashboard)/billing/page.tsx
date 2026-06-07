import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { BillingPanel } from "@/components/billing/billing-panel";

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id },
    include: { organization: true },
  });
  if (!member) redirect("/onboarding");

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Billing" description="Manage your subscription and plan" />
      <div className="flex-1 overflow-y-auto p-6">
        <BillingPanel org={member.organization} isAdmin={member.role === "ADMIN"} />
      </div>
    </div>
  );
}
