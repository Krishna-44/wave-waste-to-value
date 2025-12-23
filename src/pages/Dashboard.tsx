import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, AlertTriangle, DollarSign, Leaf } from "lucide-react";
import { OverstockAlerts } from "@/components/dashboard/OverstockAlerts";
import { DemandChart } from "@/components/dashboard/DemandChart";

const Dashboard = () => {
  const [totalStock, setTotalStock] = useState<number>(0);
  const [alertsCount, setAlertsCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;

    const fetchKpis = async () => {
      const { data: inventoryRows, error: invError } = await supabase
        .from("inventory")
        .select("stock");
      if (invError) {
        console.error("Supabase inventory error:", invError);
      }
      if (inventoryRows && isMounted) {
        console.log("Inventory rows fetched:", inventoryRows.length);
        const sum = inventoryRows.reduce((acc: number, row: { stock: number }) => acc + (row.stock || 0), 0);
        setTotalStock(sum);
      }

      const { count, error: alertsError } = await supabase
        .from("alerts")
        .select("id", { count: "exact", head: true });
      if (alertsError) {
        console.error("Supabase alerts error:", alertsError);
      }
      if (isMounted) setAlertsCount(count ?? 0);
    };

    fetchKpis();
    return () => {
      isMounted = false;
    };
  }, []);

  const kpis = [
    {
      title: "Total Stock",
      value: totalStock.toLocaleString(),
      change: "",
      icon: Leaf,
      color: "text-success",
    },
    {
      title: "Active Alerts",
      value: alertsCount.toString(),
      change: "",
      icon: AlertTriangle,
      color: "text-warning",
    },
    {
      title: "Forecast Accuracy",
      value: "92.7%",
      change: "+3.2%",
      icon: TrendingUp,
      color: "text-secondary",
    },
    {
      title: "Recovered Value",
      value: "₹2.4M",
      change: "+18.3%",
      icon: DollarSign,
      color: "text-primary",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Dashboard Overview</h1>
          <p className="text-muted-foreground">Real-time insights into your supply chain optimization</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi) => (
            <Card key={kpi.title} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.title}
                </CardTitle>
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-1">{kpi.value}</div>
                <p className={`text-sm ${kpi.change.startsWith('+') ? 'text-success' : 'text-destructive'}`}>
                  {kpi.change} from last month
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts and Alerts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <DemandChart />
          <OverstockAlerts />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
