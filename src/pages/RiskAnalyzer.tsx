import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Package, MapPin } from "lucide-react";

function parseCsv(csv: string): { headers: string[]; rows: number[][] } {
  const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return { headers: [], rows: [] };
  const headers = lines[0].split(/[,\s]+/).map((h) => h.trim());
  const rows = lines.slice(1).map((line) => line.split(/[,\s]+/).map(Number)).filter((r) => r.every(Number.isFinite));
  return { headers, rows };
}

// Very lightweight Random Forest using decision stumps (one-level trees)
// Each stump picks one random feature and a random threshold from data; predicts majority class per side
type Stump = { feature: number; threshold: number; leftClass: number; rightClass: number };

function trainRandomForest(rows: number[][], labelIndex: number, numTrees: number): Stump[] {
  const features = rows[0]?.length ?? 0;
  const Xy = rows.map((r) => r);
  const stumps: Stump[] = [];
  for (let t = 0; t < numTrees; t++) {
    const feature = Math.floor(Math.random() * (features - 1));
    // sample threshold from a random row
    const sample = Xy[Math.floor(Math.random() * Xy.length)];
    const threshold = sample[feature];
    const left: number[] = [];
    const right: number[] = [];
    for (const r of Xy) {
      if (r[feature] <= threshold) left.push(r[labelIndex]); else right.push(r[labelIndex]);
    }
    const majority = (arr: number[]) => {
      const counts: Record<number, number> = {};
      for (const v of arr) counts[v] = (counts[v] || 0) + 1;
      let best = 0, bestCount = -1;
      for (const [k, v] of Object.entries(counts)) {
        const kk = Number(k);
        if (v > bestCount) { bestCount = v; best = kk; }
      }
      return bestCount === -1 ? 0 : best;
    };
    stumps.push({ feature, threshold, leftClass: majority(left), rightClass: majority(right) });
  }
  return stumps;
}

function predictForest(stumps: Stump[], x: number[]): number {
  const votes: Record<number, number> = {};
  for (const s of stumps) {
    const cls = x[s.feature] <= s.threshold ? s.leftClass : s.rightClass;
    votes[cls] = (votes[cls] || 0) + 1;
  }
  let best = 0, bestCount = -1;
  for (const [k, v] of Object.entries(votes)) {
    const kk = Number(k);
    if (v > bestCount) { bestCount = v; best = kk; }
  }
  return best;
}

type InventoryRow = {
  id: string,
  sku_id: string,
  warehouse_id: string,
  stock: number,
  days_to_expiry: number,
  risk: number,
  sku?: { name?: string } | null,
  warehouse?: { name?: string } | null,
};

const demoRiskData: InventoryRow[] = [
  {
    id: "demo-nyc-kit",
    sku_id: "SKU-PLANT-01",
    warehouse_id: "NYC-F01",
    stock: 1180,
    days_to_expiry: 18,
    risk: 78,
    sku: { name: "Plant-based meal kit" },
    warehouse: { name: "NYC Fulfillment" },
  },
  {
    id: "demo-chi-dairy",
    sku_id: "SKU-DAIRY-07",
    warehouse_id: "CHI-C02",
    stock: 860,
    days_to_expiry: 27,
    risk: 62,
    sku: { name: "Probiotic yogurt 4-pack" },
    warehouse: { name: "Chicago Cold Chain" },
  },
  {
    id: "demo-la-cos",
    sku_id: "SKU-COS-11",
    warehouse_id: "LA-W01",
    stock: 640,
    days_to_expiry: 44,
    risk: 42,
    sku: { name: "Upcycled face serum" },
    warehouse: { name: "Los Angeles Hub" },
  },
  {
    id: "demo-atl-bev",
    sku_id: "SKU-BEV-03",
    warehouse_id: "ATL-W02",
    stock: 420,
    days_to_expiry: 61,
    risk: 28,
    sku: { name: "Electrolyte beverage" },
    warehouse: { name: "Atlanta Regional" },
  },
];

const supabaseConfigured =
  Boolean(import.meta.env.VITE_SUPABASE_URL) && Boolean(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

const RiskAnalyzer = () => {
  const [riskData, setRiskData] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [infoMsg, setInfoMsg] = useState<string>("");

  // RF UI state
  const [rfCsv, setRfCsv] = useState("stock,days_to_expiry,label\n1250,12,1\n890,18,1\n670,25,1\n520,32,0\n450,38,0\n380,45,0\n290,55,0\n210,68,0");
  const [numTrees, setNumTrees] = useState(25);
  const [model, setModel] = useState<Stump[] | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchRisks = async () => {
      setLoading(true);
      setErrorMsg("");
      setInfoMsg("");

      if (!supabaseConfigured) {
        if (isMounted) {
          setRiskData(demoRiskData);
          setInfoMsg("Supabase credentials missing. Showing live demo risk data.");
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("inventory")
        .select("id, sku_id, warehouse_id, stock, days_to_expiry, risk, sku:sku_id(name), warehouse:warehouse_id(name)")
        .order("risk", { ascending: false });
      if (error) {
        console.error("Supabase inventory risk fetch error:", error);
        if (isMounted) setErrorMsg(error.message || "Failed to load risk data");
      }
      if (data && isMounted) {
        setRiskData(data as InventoryRow[]);
      }
      if (isMounted) setLoading(false);
    };
    fetchRisks();
    return () => { isMounted = false; };
  }, []);

  const onTrain = () => {
    const { headers, rows } = parseCsv(rfCsv);
    const labelIndex = headers.findIndex((h) => h.toLowerCase() === "label");
    if (labelIndex === -1 || rows.length === 0) {
      setModel(null);
      return;
    }
    const stumps = trainRandomForest(rows, labelIndex, Math.max(1, Math.min(200, numTrees)));
    setModel(stumps);
  };

  const predicted = useMemo(() => {
    if (!model) return {} as Record<string, number>;
    const map: Record<string, number> = {};
    for (const row of riskData) {
      const x = [row.stock, row.days_to_expiry];
      map[row.id] = predictForest(model, x);
    }
    return map;
  }, [model, riskData]);

  const getStatus = (risk: number) => {
    if (risk >= 70) return "critical";
    if (risk >= 50) return "high";
    if (risk >= 35) return "medium";
    return "low";
  };
  const summary = riskData.reduce(
    (acc, item) => {
      const status = getStatus(item.risk || 0);
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0 } as Record<string, number>
  );

  const getRiskColor = (risk: number) => {
    if (risk >= 70) return "text-destructive";
    if (risk >= 50) return "text-warning";
    return "text-success";
  };
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case "critical": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      default: return "outline";
    }
  };
  const getRiskBg = (risk: number) => {
    if (risk >= 70) return "bg-destructive/10";
    if (risk >= 50) return "bg-warning/10";
    return "bg-success/10";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Overstock Risk Analyzer</h1>
          <p className="text-muted-foreground">Train a simple Random Forest (decision stumps) and compare predictions</p>
        </div>

        {/* Random Forest trainer */}
        <Card>
          <CardHeader>
            <CardTitle>Random Forest Classifier (Demo)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Training Data CSV (headers required: stock, days_to_expiry, label)</label>
              <textarea
                value={rfCsv}
                onChange={(e) => setRfCsv(e.target.value)}
                className="w-full h-28 p-3 rounded-md border bg-transparent"
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm">Trees:</label>
              <input
                type="number"
                min={1}
                max={200}
                value={numTrees}
                onChange={(e) => setNumTrees(parseInt(e.target.value || '1', 10))}
                className="w-24 p-2 rounded-md border bg-transparent"
              />
              <button onClick={onTrain} className="px-4 py-2 rounded-md bg-primary text-primary-foreground">Train</button>
              {model && <span className="text-sm text-muted-foreground">Model trained with {model.length} stumps</span>}
            </div>
          </CardContent>
        </Card>

        {/* Risk Summary */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="border-destructive/50">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-destructive mb-2">{summary.critical}</div>
                <div className="text-sm text-muted-foreground">Critical Risk</div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-warning/50">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-warning mb-2">{summary.high}</div>
                <div className="text-sm text-muted-foreground">High Risk</div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-primary/50">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">{summary.medium}</div>
                <div className="text-sm text-muted-foreground">Medium Risk</div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-success/50">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-success mb-2">{summary.low}</div>
                <div className="text-sm text-muted-foreground">Low Risk</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Risk Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              SKU Risk Assessment Matrix
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="text-sm text-muted-foreground">Loading risk data...</div>
            )}
            {!!errorMsg && (
              <div className="text-sm text-destructive">{errorMsg}</div>
            )}
            {!!infoMsg && !errorMsg && (
              <div className="text-sm text-muted-foreground">{infoMsg}</div>
            )}
            {!loading && !errorMsg && riskData.length === 0 && (
              <div className="text-sm text-muted-foreground">No risk records found. Check RLS policies and seed data.</div>
            )}
            <div className="space-y-3">
              {riskData.map((item) => {
                const status = getStatus(item.risk || 0);
                const rf = model ? predicted[item.id] : undefined;
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-lg border ${getRiskBg(item.risk)} hover:shadow-md transition-shadow`}
                  >
                    <div className="grid md:grid-cols-6 gap-4 items-center">
                      <div className="md:col-span-2">
                        <div className="flex items-start gap-3">
                          <Package className="w-5 h-5 text-muted-foreground mt-1" />
                          <div>
                            <div className="font-semibold">{item.sku?.name || item.sku_id}</div>
                            <div className="text-sm text-muted-foreground">ID: {item.sku_id}</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{item.warehouse?.name || item.warehouse_id}</span>
                      </div>
                      <div className="text-center">
                        <div className="font-bold">{item.stock}</div>
                        <div className="text-xs text-muted-foreground">Units</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${getRiskColor(item.risk)}`}>{item.risk}%</div>
                        <div className="text-xs text-muted-foreground">Risk Score</div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={getBadgeVariant(status)}>{status.toUpperCase()}</Badge>
                        <span className="text-xs text-muted-foreground">Expires in {item.days_to_expiry} days</span>
                        {model && (
                          <span className="text-xs">RF Pred: {rf === undefined ? '-' : rf}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RiskAnalyzer;
