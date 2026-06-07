import { AlertTriangle, Bell, Shield, Activity, Server } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface KpiCardsProps {
  totalAlerts: number;
  openAlerts: number;
  criticalAlerts: number;
  openIncidents: number;
  totalAssets: number;
}

export function KpiCards({ totalAlerts, openAlerts, criticalAlerts, openIncidents, totalAssets }: KpiCardsProps) {
  const cards = [
    {
      label: "Total Alerts",
      value: totalAlerts,
      icon: Bell,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Open Alerts",
      value: openAlerts,
      icon: Activity,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      label: "Critical Threats",
      value: criticalAlerts,
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
    {
      label: "Active Incidents",
      value: openIncidents,
      icon: Shield,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      label: "Monitored Assets",
      value: totalAssets,
      icon: Server,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map(({ label, value, icon: Icon, color, bg }) => (
        <Card key={label}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-muted-foreground">{label}</p>
              <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${bg}`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold">{value.toLocaleString()}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
