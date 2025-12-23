import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function parseCsvPairs(csv: string): Array<{ x: number; y: number }> {
  return csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(/[,\s]+/).map(Number))
    .filter((arr) => arr.length >= 2 && Number.isFinite(arr[0]) && Number.isFinite(arr[1]))
    .map(([x, y]) => ({ x, y }));
}

function polyfit(points: Array<{ x: number; y: number }>, degree: number): number[] {
  const n = degree + 1;
  const X = Array.from({ length: n }, () => Array(n).fill(0));
  const Y = Array(n).fill(0);
  // Build normal equations X^T X and X^T y
  for (const { x, y } of points) {
    const powers: number[] = [];
    let v = 1;
    for (let i = 0; i < n; i++) {
      powers.push(v);
      v *= x;
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        X[i][j] += powers[i] * powers[j];
      }
      Y[i] += powers[i] * y;
    }
  }
  // Solve X a = Y via Gaussian elimination
  for (let i = 0; i < n; i++) {
    // Pivot
    let maxRow = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(X[r][i]) > Math.abs(X[maxRow][i])) maxRow = r;
    if (maxRow !== i) {
      [X[i], X[maxRow]] = [X[maxRow], X[i]];
      [Y[i], Y[maxRow]] = [Y[maxRow], Y[i]];
    }
    const pivot = X[i][i] || 1e-12;
    // Normalize row
    for (let c = i; c < n; c++) X[i][c] /= pivot;
    Y[i] /= pivot;
    // Eliminate
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = X[r][i];
      for (let c = i; c < n; c++) X[r][c] -= f * X[i][c];
      Y[r] -= f * Y[i];
    }
  }
  return Y; // coefficients a0..ad
}

function polyval(coeffs: number[], x: number): number {
  let y = 0;
  let xp = 1;
  for (let i = 0; i < coeffs.length; i++) {
    y += coeffs[i] * xp;
    xp *= x;
  }
  return y;
}

const Simulator = () => {
  const [transportCost, setTransportCost] = useState([50]);
  const [discountRate, setDiscountRate] = useState([15]);
  const [shelfLife, setShelfLife] = useState([30]);

  const [csv, setCsv] = useState("1,200\n2,240\n3,310\n4,356\n5,398\n6,412\n7,445");
  const [degree, setDegree] = useState([3]);

  const calculateROI = () => {
    const baseROI = 185000;
    const transportImpact = (100 - transportCost[0]) * 1000;
    const discountImpact = (25 - discountRate[0]) * 800;
    const shelfLifeImpact = shelfLife[0] * 500;
    return Math.round(baseROI + transportImpact + discountImpact + shelfLifeImpact);
  };

  const points = useMemo(() => parseCsvPairs(csv), [csv]);
  const coeffs = useMemo(() => {
    if (points.length < degree[0] + 1) return [] as number[];
    try {
      return polyfit(points, degree[0]);
    } catch {
      return [] as number[];
    }
  }, [points, degree]);

  const fitted = useMemo(() => {
    if (!coeffs.length) return [] as Array<{ x: number; y: number }>;
    const xs = points.length ? points.map((p) => p.x) : [1, 2, 3, 4, 5];
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const out: Array<{ x: number; y: number }> = [];
    const steps = Math.max(5, xs.length);
    for (let i = 0; i < steps; i++) {
      const x = minX + (i * (maxX - minX)) / (steps - 1);
      out.push({ x, y: polyval(coeffs, x) });
    }
    return out;
  }, [coeffs, points]);

  const simulationData = [
    { scenario: "Current", value: 185000, color: "hsl(var(--primary))" },
    { scenario: "Optimistic", value: 245000, color: "hsl(var(--success))" },
    { scenario: "Pessimistic", value: 142000, color: "hsl(var(--destructive))" },
    { scenario: "Your Simulation", value: calculateROI(), color: "hsl(var(--secondary))" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">What-If Simulator</h1>
          <p className="text-muted-foreground">Polynomial regression fit + ROI scenario simulation</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Controls */}
          <Card>
            <CardHeader>
              <CardTitle>Simulation Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label>Transport Cost per Unit</Label>
                  <span className="text-sm font-bold">₹{transportCost[0]}</span>
                </div>
                <Slider value={transportCost} onValueChange={setTransportCost} min={20} max={100} step={5} className="w-full" />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label>Discount Rate</Label>
                  <span className="text-sm font-bold">{discountRate[0]}%</span>
                </div>
                <Slider value={discountRate} onValueChange={setDiscountRate} min={0} max={50} step={5} className="w-full" />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label>Remaining Shelf Life (days)</Label>
                  <span className="text-sm font-bold">{shelfLife[0]}</span>
                </div>
                <Slider value={shelfLife} onValueChange={setShelfLife} min={7} max={90} step={1} className="w-full" />
              </div>

              <div className="pt-6 border-t">
                <div className="bg-gradient-primary text-white p-6 rounded-lg">
                  <div className="text-sm opacity-90 mb-2">Projected ROI</div>
                  <div className="text-4xl font-bold">₹{calculateROI().toLocaleString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardHeader>
              <CardTitle>Scenario Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={simulationData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="scenario" />
                  <YAxis />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>

              <div className="mt-6 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Polynomial Regression Degree</Label>
                    <span className="text-sm font-bold">{degree[0]}</span>
                  </div>
                  <Slider value={degree} onValueChange={setDegree} min={1} max={5} step={1} className="w-full" />
                </div>
                <div>
                  <Label className="block mb-2">Training Data (CSV: x,y per line)</Label>
                  <textarea
                    value={csv}
                    onChange={(e) => setCsv(e.target.value)}
                    className="w-full h-32 p-3 rounded-md border bg-transparent"
                    placeholder="1,200\n2,240\n3,310"
                  />
                </div>
                <div>
                  <Label className="block mb-2">Fitted Points</Label>
                  <div className="text-xs text-muted-foreground">
                    {fitted.length ? fitted.map(p => `(${p.x.toFixed(2)}, ${p.y.toFixed(1)})`).join(', ') : 'Not enough data to fit'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Simulator;
