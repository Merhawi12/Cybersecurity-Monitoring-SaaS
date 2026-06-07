import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit, getClientIp } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  identifier: z.string().min(1),
  type: z.union([
    z.literal("SERVER"), z.literal("WORKSTATION"), z.literal("NETWORK_DEVICE"),
    z.literal("CLOUD_RESOURCE"), z.literal("DOMAIN"), z.literal("APPLICATION"), z.literal("OTHER"),
  ]).default("SERVER"),
  os: z.string().optional(),
  tags: z.array(z.string()).optional(),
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

    const asset = await prisma.asset.create({
      data: {
        name: data.name,
        identifier: data.identifier,
        type: data.type,
        os: data.os,
        organizationId: data.organizationId,
        tags: JSON.stringify(data.tags ?? []),
      },
    });

    logAudit({
      action: "CREATE_ASSET",
      resource: "asset",
      resourceId: asset.id,
      userId: session.user.id,
      userEmail: member.user.email,
      organizationId: data.organizationId,
      ipAddress: getClientIp(req),
      metadata: { name: data.name, identifier: data.identifier, type: data.type },
    });

    return NextResponse.json(asset, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues[0]?.message ?? "Validation error" }, { status: 400 });
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
