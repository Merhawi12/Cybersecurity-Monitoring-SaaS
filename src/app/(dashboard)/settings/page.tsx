import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { SettingsPanel } from "@/components/settings/settings-panel";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id },
    include: {
      organization: {
        include: {
          members: {
            include: { user: { select: { id: true, name: true, email: true, image: true } } },
          },
        },
      },
    },
  });

  if (!member) redirect("/onboarding");

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Settings" description="Organization and account settings" />
      <div className="flex-1 overflow-y-auto p-6">
        <SettingsPanel member={member} />
      </div>
    </div>
  );
}
