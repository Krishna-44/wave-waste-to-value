import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

type AlertRow = {
  id: string;
  sku_id: string;
  risk: number;
  status: string;
  sku?: { name?: string } | null;
};

export const OverstockAlerts = () => {
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    const fetchAlerts = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("alerts")
        .select("id, sku_id, risk, status, sku:sku_id(name)")
        .order("risk", { ascending: false })
        .limit(5);
      if (error) {
        console.error("Supabase alerts fetch error:", error);
        if (isMounted) setErrorMsg(error.message || "Failed to load alerts");
      }
      if (data && isMounted) {
        console.log("Alerts fetched:", data.length);
        setAlerts(data as AlertRow[]);
      }
      if (isMounted) setLoading(false);
    };
    fetchAlerts();
    return () => { isMounted = false; };
  }, []);

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case "critical": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      default: return "outline";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-warning" />
          Top 5 Overstock Risks
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="text-sm text-muted-foreground">Loading alerts...</div>
        )}
        {!!errorMsg && (
          <div className="text-sm text-destructive">{errorMsg}</div>
        )}
        {!loading && !errorMsg && alerts.length === 0 && (
          <div className="text-sm text-muted-foreground">No alerts found. Check RLS policies and seed data.</div>
        )}
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex-1">
                <div className="font-semibold">{alert.sku?.name || alert.sku_id}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-bold text-lg">{alert.risk}%</div>
                  <div className="text-xs text-muted-foreground">Risk</div>
                </div>
                <Badge variant={getBadgeVariant(alert.status)}>{alert.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
