import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetAdminRevenue } from "@workspace/api-client-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { LineChart, LineChart as LucideLineChart } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function RevenuePage() {
  const { data, isLoading } = useGetAdminRevenue({ period: 'month' });

  const mockData = data?.breakdown || [
    { date: "Week 1", revenue: 12000 },
    { date: "Week 2", revenue: 15000 },
    { date: "Week 3", revenue: 10000 },
    { date: "Week 4", revenue: 18000 },
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-emerald-500/10 rounded-2xl">
          <LucideLineChart className="w-8 h-8 text-emerald-500" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Revenue Analytics</h1>
          <p className="text-muted-foreground mt-1">Detailed financial performance reports.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Revenue (Month)</p>
            <h2 className="text-4xl font-bold text-emerald-400">{formatCurrency(data?.totalRevenue || 55000)}</h2>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">From Coin Sales</p>
            <h2 className="text-4xl font-bold text-white">{formatCurrency(data?.coinRevenue || 40000)}</h2>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">From VIP Subscriptions</p>
            <h2 className="text-4xl font-bold text-white">{formatCurrency(data?.vipRevenue || 15000)}</h2>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  cursor={{fill: 'hsl(var(--white)/0.05)'}}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
