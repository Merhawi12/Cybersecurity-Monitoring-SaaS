import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = process.env.RESEND_FROM_EMAIL ?? "alerts@cyberwatch.app";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

interface AlertEmailPayload {
  to: string[];
  alertTitle: string;
  severity: string;
  category: string;
  sourceIp?: string | null;
  assetName?: string | null;
  orgName: string;
  alertId: string;
}

export async function sendAlertEmail(payload: AlertEmailPayload) {
  const { to, alertTitle, severity, category, sourceIp, assetName, orgName, alertId } = payload;

  const severityColor = {
    CRITICAL: "#ef4444",
    HIGH: "#f97316",
    MEDIUM: "#eab308",
    LOW: "#22c55e",
    INFO: "#3b82f6",
  }[severity] ?? "#6b7280";

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width" /></head>
<body style="margin:0;padding:0;background:#0f1117;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f1117;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#161b26;border-radius:12px;border:1px solid #1f2937;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="padding:24px 28px;border-bottom:1px solid #1f2937;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <span style="font-size:18px;font-weight:700;color:#e5e7eb;">🛡 CyberWatch</span>
                  <span style="font-size:13px;color:#6b7280;margin-left:8px;">${orgName}</span>
                </td>
                <td align="right">
                  <span style="display:inline-block;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;background:${severityColor}20;color:${severityColor};border:1px solid ${severityColor}40;">
                    ${severity}
                  </span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:28px;">
            <p style="margin:0 0 6px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:#6b7280;">Security Alert</p>
            <h1 style="margin:0 0 20px;font-size:20px;font-weight:700;color:#f9fafb;line-height:1.3;">${alertTitle}</h1>

            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1f2937;border-radius:8px;overflow:hidden;margin-bottom:24px;">
              ${assetName ? `
              <tr>
                <td style="padding:10px 14px;font-size:12px;color:#9ca3af;width:120px;">Asset</td>
                <td style="padding:10px 14px;font-size:13px;color:#e5e7eb;font-weight:500;">${assetName}</td>
              </tr>` : ""}
              ${sourceIp ? `
              <tr style="border-top:1px solid #374151;">
                <td style="padding:10px 14px;font-size:12px;color:#9ca3af;">Source IP</td>
                <td style="padding:10px 14px;font-size:13px;color:#e5e7eb;font-family:monospace;">${sourceIp}</td>
              </tr>` : ""}
              <tr style="border-top:1px solid #374151;">
                <td style="padding:10px 14px;font-size:12px;color:#9ca3af;">Category</td>
                <td style="padding:10px 14px;font-size:13px;color:#e5e7eb;">${category}</td>
              </tr>
              <tr style="border-top:1px solid #374151;">
                <td style="padding:10px 14px;font-size:12px;color:#9ca3af;">Time</td>
                <td style="padding:10px 14px;font-size:13px;color:#e5e7eb;">${new Date().toUTCString()}</td>
              </tr>
            </table>

            <a href="${APP_URL}/dashboard/alerts"
               style="display:inline-block;padding:10px 20px;background:#3b82f6;color:#fff;text-decoration:none;border-radius:7px;font-size:13px;font-weight:600;">
              View Alert →
            </a>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 28px;border-top:1px solid #1f2937;font-size:11px;color:#4b5563;">
            You're receiving this because you're a team member of ${orgName}.
            <a href="${APP_URL}/dashboard/settings" style="color:#6b7280;">Manage notifications</a>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return resend.emails.send({
    from: FROM,
    to,
    subject: `[${severity}] ${alertTitle}`,
    html,
  });
}

interface WelcomeEmailPayload {
  to: string;
  name: string;
  orgName: string;
}

export async function sendWelcomeEmail({ to, name, orgName }: WelcomeEmailPayload) {
  return resend.emails.send({
    from: FROM,
    to: [to],
    subject: `Welcome to CyberWatch — ${orgName}`,
    html: `
<div style="font-family:sans-serif;max-width:480px;margin:40px auto;color:#e5e7eb;background:#161b26;padding:32px;border-radius:12px;border:1px solid #1f2937;">
  <h2 style="margin:0 0 12px;color:#f9fafb;">Welcome, ${name}!</h2>
  <p style="color:#9ca3af;">Your organization <strong style="color:#e5e7eb;">${orgName}</strong> is now set up on CyberWatch.</p>
  <p style="color:#9ca3af;">Start by adding your first asset or sending an event to your ingestion endpoint.</p>
  <a href="${APP_URL}/dashboard" style="display:inline-block;margin-top:16px;padding:10px 20px;background:#3b82f6;color:#fff;text-decoration:none;border-radius:7px;font-size:13px;font-weight:600;">Open Dashboard →</a>
</div>`,
  });
}
