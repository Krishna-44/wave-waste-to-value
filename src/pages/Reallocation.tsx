import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, DollarSign, Truck } from "lucide-react";

type TransferRow = {
  id: string,
  sku_id: string,
  from_warehouse_id: string,
  to_warehouse_id: string,
  quantity: number,
  transport_cost: number,
  recovered_margin: number,
  confidence: number,
  net_value: number,
  status: string,
  sku?: { name?: string } | null,
  from_warehouse?: { name?: string } | null,
  to_warehouse?: { name?: string } | null,
};

const Reallocation = () => {
  const [transfers, setTransfers] = useState<TransferRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");
  // ephemeral approval state (clears on refresh)
  const [approvedUntilById, setApprovedUntilById] = useState<Record<string, number>>({});

  useEffect(() => {
    let isMounted = true;
    const fetchTransfers = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("transfers")
        .select(`
          id, sku_id, from_warehouse_id, to_warehouse_id, quantity, transport_cost, recovered_margin, confidence, net_value, status,
          sku:sku_id(name),
          from_warehouse:from_warehouse_id(name),
          to_warehouse:to_warehouse_id(name)
        `)
        .order("created_at", { ascending: false });
      if (error) {
        console.error("Supabase transfers fetch error:", error);
        if (isMounted) setErrorMsg(error.message || "Failed to load transfers");
      }
      if (data && isMounted) {
        console.log("Transfers fetched:", data.length);
        setTransfers(data as TransferRow[]);
      }
      if (isMounted) setLoading(false);
    };
    fetchTransfers();
    return () => { isMounted = false; };
  }, []);

  // Clean up expired approvals every 5s
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setApprovedUntilById((prev) => {
        const next: Record<string, number> = {};
        for (const [id, until] of Object.entries(prev)) {
          if (until > now) next[id] = until;
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = (id: string) => {
    const expiresAt = Date.now() + 60_000; // 1 minute
    setApprovedUntilById((prev) => ({ ...prev, [id]: expiresAt }));
    // ensure it auto-expires
    setTimeout(() => {
      setApprovedUntilById((prev) => {
        const { [id]: _drop, ...rest } = prev;
        return rest;
      });
    }, 60_000);
  };

  const handleCancel = (id: string) => {
    setApprovedUntilById((prev) => {
      const { [id]: _drop, ...rest } = prev;
      return rest;
    });
  };

  // Summaries
  const totalRecovery = transfers.reduce((acc, t) => acc + (t.recovered_margin || 0), 0);
  const totalUnits = transfers.reduce((acc, t) => acc + (t.quantity || 0), 0);
  const avgConfidence = transfers.length ? (transfers.reduce((acc, t) => acc + (t.confidence || 0), 0) / transfers.length) : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Reallocation Optimizer</h1>
          <p className="text-muted-foreground">Linear programming optimization for inventory transfers</p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="bg-gradient-primary text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">₹{totalRecovery.toLocaleString()}</div>
                  <div className="text-sm opacity-90">Total Potential Recovery</div>
                </div>
                <DollarSign className="w-10 h-10 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-secondary text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{totalUnits.toLocaleString()}</div>
                  <div className="text-sm opacity-90">Units to Transfer</div>
                </div>
                <Truck className="w-10 h-10 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-accent text-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{avgConfidence.toFixed(1)}%</div>
                  <div className="text-sm opacity-90">Avg Confidence</div>
                </div>
                <TrendingUp className="w-10 h-10 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Recommended Transfers</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="text-sm text-muted-foreground">Loading transfers...</div>
            )}
            {!!errorMsg && (
              <div className="text-sm text-destructive">{errorMsg}</div>
            )}
            {!loading && !errorMsg && transfers.length === 0 && (
              <div className="text-sm text-muted-foreground">No transfers found. Check RLS policies and seed data.</div>
            )}
            <div className="space-y-4">
              {transfers.map((transfer) => (
                <div
                  key={transfer.id}
                  className="p-4 bg-muted/30 rounded-lg border hover:shadow-md transition-shadow"
                >
                  <div className="grid md:grid-cols-12 gap-4 items-center">
                    {/* SKU & Route */}
                    <div className="md:col-span-5">
                      <div className="font-bold text-lg mb-2">{transfer.sku?.name || transfer.sku_id}</div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">{transfer.from_warehouse?.name || transfer.from_warehouse_id}</span>
                        <ArrowRight className="w-4 h-4 text-primary" />
                        <span className="font-medium">{transfer.to_warehouse?.name || transfer.to_warehouse_id}</span>
                      </div>
                    </div>
                    {/* Quantity */}
                    <div className="md:col-span-2 text-center">
                      <div className="text-2xl font-bold text-primary">{transfer.quantity}</div>
                      <div className="text-xs text-muted-foreground">Units</div>
                    </div>
                    {/* Financial Impact */}
                    <div className="md:col-span-3">
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Transport:</span>
                          <span className="font-medium">₹{transfer.transport_cost?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Recovery:</span>
                          <span className="font-medium text-success">₹{transfer.recovered_margin?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between border-t pt-1">
                          <span className="font-semibold">Net Value:</span>
                          <span className="font-bold text-primary">₹{transfer.net_value?.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    {/* Action */}
                    <div className="md:col-span-2 flex flex-col items-end gap-2">
                      <Badge variant="outline" className="mb-2">
                        {transfer.confidence}% Confidence
                      </Badge>
                      {approvedUntilById[transfer.id] && approvedUntilById[transfer.id] > Date.now() ? (
                        <div className="flex gap-2 w-full">
                          <Button size="sm" className="w-full" variant="secondary" disabled>
                            Approved
                          </Button>
                          <Button size="sm" className="w-full" variant="outline" onClick={() => handleCancel(transfer.id)}>
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button size="sm" className="w-full" onClick={() => handleApprove(transfer.id)}>
                          Approve Transfer
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Reallocation;
