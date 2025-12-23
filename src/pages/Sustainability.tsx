import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type MetricPoint = {
  month: string;
  co2SavedTons: number; // CO2 saved compared to baseline
  wasteAvoidedTons: number; // physical waste avoided
  recoveryValueUsd: number; // recovered value from optimized actions
};

const sampleData: MetricPoint[] = [
  { month: "Jan", co2SavedTons: 12, wasteAvoidedTons: 8, recoveryValueUsd: 42000 },
  { month: "Feb", co2SavedTons: 14, wasteAvoidedTons: 9, recoveryValueUsd: 47000 },
  { month: "Mar", co2SavedTons: 16, wasteAvoidedTons: 11, recoveryValueUsd: 52000 },
  { month: "Apr", co2SavedTons: 19, wasteAvoidedTons: 13, recoveryValueUsd: 61000 },
  { month: "May", co2SavedTons: 22, wasteAvoidedTons: 15, recoveryValueUsd: 69000 },
  { month: "Jun", co2SavedTons: 24, wasteAvoidedTons: 17, recoveryValueUsd: 74000 },
];

const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

const Sustainability = () => {
  const totals = useMemo(() => {
    const co2 = sampleData.reduce((a, b) => a + b.co2SavedTons, 0);
    const waste = sampleData.reduce((a, b) => a + b.wasteAvoidedTons, 0);
    const value = sampleData.reduce((a, b) => a + b.recoveryValueUsd, 0);
    return { co2, waste, value };
  }, []);

  const exportCsv = () => {
    const header = ["month,co2SavedTons,wasteAvoidedTons,recoveryValueUsd"]; 
    const rows = sampleData.map(
      d => `${d.month},${d.co2SavedTons},${d.wasteAvoidedTons},${d.recoveryValueUsd}`
    );
    const blob = new Blob([header.concat(rows).join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sustainability_audit_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Sustainability Tracking</h1>
        <Button onClick={exportCsv} className="gap-2">Export Audit Report (CSV)</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Total CO₂ Saved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totals.co2.toFixed(0)} tons</div>
            <p className="text-sm text-muted-foreground">vs. baseline over period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Waste Avoided</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totals.waste.toFixed(0)} tons</div>
            <p className="text-sm text-muted-foreground">diverted from landfill</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recovered Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatUsd(totals.value)}</div>
            <p className="text-sm text-muted-foreground">from smart reallocation</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>CO₂ Savings Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sampleData} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                <defs>
                  <linearGradient id="co2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="co2SavedTons" name="CO₂ saved (t)" stroke="#16a34a" fill="url(#co2)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Waste Avoided and Recovery</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sampleData} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="wasteAvoidedTons" name="Waste avoided (t)" fill="#06b6d4" />
                <Bar dataKey="recoveryValueUsd" name="Recovered value (USD)" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Sustainability;


