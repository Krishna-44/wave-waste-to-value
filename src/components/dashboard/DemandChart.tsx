import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const data = [
  { date: "Jan 1", actual: 245, predicted: 240 },
  { date: "Jan 8", actual: 289, predicted: 285 },
  { date: "Jan 15", actual: 312, predicted: 320 },
  { date: "Jan 22", actual: 356, predicted: 350 },
  { date: "Jan 29", actual: 398, predicted: 390 },
  { date: "Feb 5", actual: 412, predicted: 425 },
  { date: "Feb 12", actual: 445, predicted: 440 },
];

export const DemandChart = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>30-Day Demand Forecast</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="actual" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name="Actual Demand"
            />
            <Line 
              type="monotone" 
              dataKey="predicted" 
              stroke="hsl(var(--secondary))" 
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Predicted Demand"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
