"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/lib/stripe";
import { Check, Zap, ExternalLink } from "lucide-react";

type Org = {
  plan: string;
  stripeCurrentPeriodEnd: Date | null;
  stripeSubscriptionId: string | null;
};

interface BillingPanelProps {
  org: Org;
  isAdmin: boolean;
}

export function BillingPanel({ org, isAdmin }: BillingPanelProps) {
  const [loading, setLoading] = useState<string | null>(null);

  async function subscribe(plan: "PRO" | "ENTERPRISE") {
    setLoading(plan);
    const res = await fetch("/api/stripe/create-checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setLoading(null);
  }

  async function openPortal() {
    setLoading("portal");
    const res = await fetch("/api/stripe/create-portal", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setLoading(null);
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Current plan */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Current Plan</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-lg">{PLANS[org.plan as keyof typeof PLANS].name}</p>
            {org.stripeCurrentPeriodEnd && (
              <p className="text-xs text-muted-foreground mt-1">
                Renews {new Date(org.stripeCurrentPeriodEnd).toLocaleDateString()}
              </p>
            )}
          </div>
          {org.stripeSubscriptionId && isAdmin && (
            <Button variant="outline" size="sm" onClick={openPortal} disabled={loading === "portal"}>
              <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
              {loading === "portal" ? "Opening..." : "Manage subscription"}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(["FREE", "PRO", "ENTERPRISE"] as const).map((planKey) => {
          const plan = PLANS[planKey];
          const isCurrent = org.plan === planKey;
          const isPro = planKey === "PRO";

          return (
            <Card key={planKey} className={isPro ? "border-primary/40 shadow-lg shadow-primary/5" : ""}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-semibold">{plan.name}</p>
                    <p className="text-2xl font-bold mt-1">
                      {plan.price === 0 ? "Free" : `$${plan.price}`}
                      {plan.price > 0 && <span className="text-sm font-normal text-muted-foreground">/mo</span>}
                    </p>
                  </div>
                  {isPro && <Badge variant="info">Popular</Badge>}
                  {isCurrent && <Badge variant="secondary">Current</Badge>}
                </div>

                <ul className="space-y-2 mb-5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="w-3.5 h-3.5 text-green-400 mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                {!isCurrent && isAdmin && planKey !== "FREE" && (
                  <Button
                    className="w-full"
                    variant={isPro ? "default" : "outline"}
                    size="sm"
                    onClick={() => subscribe(planKey)}
                    disabled={loading === planKey}
                  >
                    <Zap className="w-3.5 h-3.5 mr-1.5" />
                    {loading === planKey ? "Redirecting..." : `Upgrade to ${plan.name}`}
                  </Button>
                )}
                {isCurrent && (
                  <Button className="w-full" variant="secondary" size="sm" disabled>
                    Active plan
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
