"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check } from "lucide-react";
import { useState } from "react";

type Member = {
  role: string;
  organization: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    apiKey: string;
    members: {
      role: string;
      user: { id: string; name: string | null; email: string; image: string | null };
    }[];
  };
};

function planBadge(plan: string) {
  if (plan === "ENTERPRISE") return <Badge variant="critical">Enterprise</Badge>;
  if (plan === "PRO") return <Badge variant="info">Pro</Badge>;
  return <Badge variant="secondary">Free</Badge>;
}

function roleBadge(role: string) {
  if (role === "ADMIN") return <Badge variant="high">Admin</Badge>;
  if (role === "ANALYST") return <Badge variant="medium">Analyst</Badge>;
  return <Badge variant="secondary">Viewer</Badge>;
}

export function SettingsPanel({ member }: { member: Member }) {
  const { organization } = member;
  const [copied, setCopied] = useState(false);

  function copyApiKey() {
    navigator.clipboard.writeText(organization.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Organization */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Organization</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{organization.name}</p>
              <p className="text-xs text-muted-foreground">/{organization.slug}</p>
            </div>
            {planBadge(organization.plan)}
          </div>
        </CardContent>
      </Card>

      {/* API Key */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">API Key</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-3">
            Use this key to send events to the ingestion endpoint:
            <code className="ml-1 text-primary">POST /api/events/ingest</code>
          </p>
          <div className="flex items-center gap-2 p-3 bg-secondary rounded-md font-mono text-xs">
            <span className="flex-1 truncate">{organization.apiKey}</span>
            <button onClick={copyApiKey} className="text-muted-foreground hover:text-foreground transition-colors">
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Header: <code className="text-primary">x-api-key: {"<your-key>"}</code>
          </p>
        </CardContent>
      </Card>

      {/* Team */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Team Members</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {organization.members.map((m) => (
              <li key={m.user.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium">{m.user.name ?? "Unnamed"}</p>
                  <p className="text-xs text-muted-foreground">{m.user.email}</p>
                </div>
                {roleBadge(m.role)}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
