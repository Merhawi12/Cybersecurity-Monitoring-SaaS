import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit, getClientIp } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(2),
  severity: z.union([
    z.literal("CRITICAL"), z.literal("HIGH"), z.literal("MEDIUM"),
    z.literal("LOW"), z.literal("INFO"),
  ]),
  description: z.string().optional(),
  organizationId: z.string(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = schema.parse(body);

    const member = await prisma.member.findFirst({
      where: { userId: session.user.id, organizationId: data.organizationId },
      include: { user: { select: { email: true } } },
    });
    if (!member) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const incident = await prisma.incident.create({ data });

    logAudit({
      action: "CREATE_INCIDENT",
      resource: "incident",
      resourceId: incident.id,
      userId: session.user.id,
      userEmail: member.user.email,
      organizationId: data.organizationId,
      ipAddress: getClientIp(req),
      metadata: { title: data.title, severity: data.severity },
    });

    return NextResponse.json(incident, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues[0]?.message ?? "Validation error" }, { status: 400 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
