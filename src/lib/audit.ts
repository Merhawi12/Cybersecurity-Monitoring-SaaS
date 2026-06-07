import { prisma } from "@/lib/prisma";

interface AuditParams {
  action: string;
  resource: string;
  resourceId?: string;
  userId: string;
  userEmail: string;
  organizationId: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}

export async function logAudit(params: AuditParams) {
  prisma.auditLog.create({
    data: {
      ...params,
      metadata: params.metadata ? JSON.stringify(params.metadata) : undefined,
    },
  }).catch(console.error);
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}
