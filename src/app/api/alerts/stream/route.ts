import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Server-Sent Events endpoint — streams new alerts to connected clients
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id },
  });
  if (!member) return new Response("Forbidden", { status: 403 });

  const orgId = member.organizationId;

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      function send(data: object) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      }

      // Send initial ping so client knows connection is alive
      send({ type: "connected", orgId });

      // Poll for new alerts every 5 seconds
      let lastSeenAt = new Date();

      const interval = setInterval(async () => {
        try {
          const newAlerts = await prisma.alert.findMany({
            where: {
              organizationId: orgId,
              createdAt: { gt: lastSeenAt },
            },
            orderBy: { createdAt: "asc" },
            take: 20,
            include: { asset: { select: { name: true } } },
          });

          if (newAlerts.length > 0) {
            lastSeenAt = newAlerts[newAlerts.length - 1].createdAt;
            for (const alert of newAlerts) {
              send({ type: "alert", data: alert });
            }
          }

          // Heartbeat to keep connection alive
          send({ type: "ping" });
        } catch {
          clearInterval(interval);
          controller.close();
        }
      }, 5000);

      // Clean up when client disconnects
      req.signal.addEventListener("abort", () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
