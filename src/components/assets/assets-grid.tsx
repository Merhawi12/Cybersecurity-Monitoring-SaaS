"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Server, Globe, Monitor, Cloud, Network, Plus } from "lucide-react";

type Asset = {
  id: string;
  name: string;
  type: string;
  identifier: string;
  os: string | null;
  riskScore: number;
  status: string;
  tags: string; // JSON string
  _count: { alerts: number; events: number };
};

const typeIcons: Record<string, React.ReactNode> = {
  SERVER: <Server className="w-4 h-4" />,
  WORKSTATION: <Monitor className="w-4 h-4" />,
  CLOUD_RESOURCE: <Cloud className="w-4 h-4" />,
  DOMAIN: <Globe className="w-4 h-4" />,
  NETWORK_DEVICE: <Network className="w-4 h-4" />,
};

function riskBadge(score: number) {
  if (score >= 80) return <Badge variant="critical">Critical Risk</Badge>;
  if (score >= 60) return <Badge variant="high">High Risk</Badge>;
  if (score >= 40) return <Badge variant="medium">Medium Risk</Badge>;
  return <Badge variant="low">Low Risk</Badge>;
}

function riskBarColor(score: number) {
  if (score >= 80) return "bg-red-500";
  if (score >= 60) return "bg-orange-500";
  if (score >= 40) return "bg-yellow-500";
  return "bg-green-500";
}

export function AssetsGrid({ assets, orgId }: { assets: Asset[]; orgId: string }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | null>(null);

  const filtered = assets.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.identifier.toLowerCase().includes(search.toLowerCase());
    const matchType = !typeFilter || a.type === typeFilter;
    return matchSearch && matchType;
  });

  const types = Array.from(new Set(assets.map((a) => a.type)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search by name or IP..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex items-center gap-1.5">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(typeFilter === t ? null : t)}
              className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                typeFilter === t
                  ? "bg-primary/15 border-primary/30 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/30"
              }`}
            >
              {t.replace("_", " ")}
            </button>
          ))}
        </div>
        <Button size="sm" className="ml-auto" onClick={async () => {
          const name = prompt("Asset name?");
          const identifier = prompt("IP / domain / hostname?");
          if (!name || !identifier) return;
          await fetch("/api/assets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, identifier, type: "SERVER", organizationId: orgId }),
          });
          window.location.reload();
        }}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Asset
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground text-sm">No assets found</Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((asset) => (
            <Card key={asset.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground">
                      {typeIcons[asset.type] ?? <Server className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{asset.name}</p>
                      <p className="text-xs font-mono text-muted-foreground">{asset.identifier}</p>
                    </div>
                  </div>
                  {riskBadge(asset.riskScore)}
                </div>

                {/* Risk bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Risk Score</span>
                    <span>{asset.riskScore}/100</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${riskBarColor(asset.riskScore)}`}
                      style={{ width: `${asset.riskScore}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{asset._count.alerts} alerts</span>
                  <span>{asset._count.events} events</span>
                  {asset.os && <span>{asset.os}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
