import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendAlertEmail } from "@/lib/email";
import { z } from "zod";

const eventSchema = z.object({
  type: z.string().min(1),
  source: z.string().min(1),
  sourceIp: z.string().optional(),
  destIp: z.string().optional(),
  severity: z.union([
    z.literal("CRITICAL"),
    z.literal("HIGH"),
    z.literal("MEDIUM"),
    z.literal("LOW"),
    z.literal("INFO"),
  ]).default("INFO"),
  rawData: z.record(z.string(), z.unknown()).optional().default({}),
  assetIdentifier: z.string().optional(),
  timestamp: z.string().optional(),
});

const batchSchema = z.object({
  events: z.array(eventSchema).min(1).max(100),
});

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-api-key") ?? req.headers.get("authorization")?.replace("Bearer ", "");
  if (!apiKey) return NextResponse.json({ error: "Missing API key" }, { status: 401 });

  const org = await prisma.organization.findUnique({
    where: { apiKey },
    include: {
      members: {
        where: { role: { in: ["ADMIN", "ANALYST"] } },
        include: { user: { select: { email: true } } },
      },
    },
  });
  if (!org) return NextResponse.json({ error: "Invalid API key" }, { status: 401 });

  try {
    const body = await req.json();
    const isBatch = Array.isArray(body?.events);
    const parsed = isBatch ? batchSchema.parse(body) : batchSchema.parse({ events: [body] });

    const created = await Promise.all(
      parsed.events.map(async (evt) => {
        let assetId: string | undefined;
        let assetName: string | undefined;
        if (evt.assetIdentifier) {
          const asset = await prisma.asset.findUnique({
            where: { organizationId_identifier: { organizationId: org.id, identifier: evt.assetIdentifier } },
          });
          assetId = asset?.id;
          assetName = asset?.name;
        }

        const event = await prisma.event.create({
          data: {
            type: evt.type,
            source: evt.source,
            sourceIp: evt.sourceIp,
            destIp: evt.destIp,
            severity: evt.severity,
            rawData: JSON.stringify(evt.rawData),
            organizationId: org.id,
            assetId,
            timestamp: evt.timestamp ? new Date(evt.timestamp) : new Date(),
          },
        });

        if (evt.severity === "CRITICAL" || evt.severity === "HIGH") {
          const alertTitle = `[${evt.severity}] ${evt.type} from ${evt.source}`;

          await prisma.alert.create({
            data: {
              title: alertTitle,
              description: `Detected ${evt.type} event from ${evt.sourceIp ?? evt.source}`,
              severity: evt.severity,
              category: evt.type,
              sourceIp: evt.sourceIp,
              destIp: evt.destIp,
              organizationId: org.id,
              assetId,
              eventId: event.id,
            },
          });

          // Fire email non-blocking — don't let email failure block the response
          const recipients = org.members
            .map((m) => m.user.email)
            .filter(Boolean) as string[];

          if (recipients.length > 0) {
            sendAlertEmail({
              to: recipients,
              alertTitle,
              severity: evt.severity,
              category: evt.type,
              sourceIp: evt.sourceIp,
              assetName,
              orgName: org.name,
              alertId: event.id,
            }).catch(console.error);
          }
        }

        return event.id;
      })
    );

    return NextResponse.json({ ingested: created.length, ids: created }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? "Validation error" }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
