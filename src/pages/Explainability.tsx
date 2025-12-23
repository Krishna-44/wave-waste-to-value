import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Lightbulb, TrendingUp } from "lucide-react";

const featureImportance = [
  { feature: "Days to Expiry", importance: 0.28, color: "hsl(var(--destructive))" },
  { feature: "Sales Trend (30d)", importance: 0.22, color: "hsl(var(--primary))" },
  { feature: "Lead Time Variance", importance: 0.18, color: "hsl(var(--warning))" },
  { feature: "Promotion Schedule", importance: 0.15, color: "hsl(var(--secondary))" },
  { feature: "Seasonal Factor", importance: 0.10, color: "hsl(var(--accent))" },
  { feature: "Regional Demand", importance: 0.07, color: "hsl(var(--success))" },
];

const Explainability = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">AI Explainability Dashboard</h1>
          <p className="text-muted-foreground">Random Forest feature importance analysis</p>
        </div>

        {/* Feature Importance Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-warning" />
              Top Risk Drivers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={featureImportance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" domain={[0, 0.3]} />
                <YAxis dataKey="feature" type="category" width={150} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value) => `${(Number(value) * 100).toFixed(1)}%`}
                />
                <Bar dataKey="importance" radius={[0, 8, 8, 0]}>
                  {featureImportance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Explanations */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Why SKU-8472 is High Risk
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Days to Expiry: 12</span>
                    <span className="text-xs text-destructive font-bold">Critical</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Product approaching expiration with limited time for reallocation
                  </p>
                </div>

                <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Sales Trend: -42%</span>
                    <span className="text-xs text-primary font-bold">High Impact</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Significant decline in sales velocity over the past 30 days
                  </p>
                </div>

                <div className="p-3 bg-warning/10 rounded-lg border border-warning/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Lead Time: 8 days variance</span>
                    <span className="text-xs text-warning font-bold">Moderate</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Transfer logistics may take longer than expected
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Model Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="text-sm font-medium mb-2">Model Type</div>
                  <div className="text-lg font-bold text-primary">Random Forest Classifier</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Ensemble method with 100 decision trees for robust predictions
                  </p>
                </div>

                <div>
                  <div className="text-sm font-medium mb-2">Training Accuracy</div>
                  <div className="text-lg font-bold text-success">96.3%</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cross-validated performance on historical data
                  </p>
                </div>

                <div>
                  <div className="text-sm font-medium mb-2">Explainability Method</div>
                  <div className="text-lg font-bold text-secondary">SHAP Values</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Shapley Additive Explanations for feature contribution analysis
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-xs text-muted-foreground">
                    <strong>Recommendation:</strong> Focus on reducing days-to-expiry risk by prioritizing
                    transfers for SKUs with &lt;15 days remaining shelf life. Consider discount strategies
                    for items with declining sales trends.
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

export default Explainability;
