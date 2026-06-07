import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, role: "ADMIN" },
  });
  if (!member) return NextResponse.json({ error: "Admins only" }, { status: 403 });

  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? 1));
  const skip = (page - 1) * 50;

  const logs = await prisma.auditLog.findMany({
    where: { organizationId: member.organizationId },
    orderBy: { createdAt: "desc" },
    skip,
    take: 50,
  });

  return NextResponse.json(logs);
}
