import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetAdminRevenue } from "@workspace/api-client-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area } from "recharts";
import { TrendingUp, Coins, Crown, DollarSign } from "lucide-react";

export default function RevenuePage() {
  const { data, isLoading } = useGetAdminRevenue({ period: "month" });

  const mockWeekly = [
    { date: "الأسبوع 1", revenue: 12000, coins: 8000, vip: 4000 },
    { date: "الأسبوع 2", revenue: 18000, coins: 12000, vip: 6000 },
    { date: "الأسبوع 3", revenue: 14000, coins: 9500, vip: 4500 },
    { date: "الأسبوع 4", revenue: 21000, coins: 15000, vip: 6000 },
  ];

  const chartData = data?.breakdown || mockWeekly;

  const stats = [
    { label: "إجمالي الإيرادات (الشهر)", value: `$${(data?.totalRevenue || 65000).toLocaleString("ar")}`, icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
    { label: "مبيعات الكوينز", value: `$${(data?.coinRevenue || 44500).toLocaleString("ar")}`, icon: Coins, color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
    { label: "اشتراكات VIP", value: `$${(data?.vipRevenue || 20500).toLocaleString("ar")}`, icon: Crown, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4">
        <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
          <TrendingUp className="w-7 h-7 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">تحليل الإيرادات</h1>
          <p className="text-muted-foreground text-sm mt-0.5">تقارير الأداء المالي التفصيلية</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((s, i) => (
          <Card key={i} className={`border ${s.border}`}>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                <h2 className={`text-2xl font-black ${s.color}`}>{s.value}</h2>
              </div>
              <div className={`w-12 h-12 rounded-2xl ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-6 h-6 ${s.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">الإيرادات الأسبوعية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorVip" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 11}} tickFormatter={(v) => `$${v}`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '10px', fontFamily: 'Cairo' }} />
                <Area type="monotone" dataKey="revenue" name="الإيرادات الكلية" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="vip" name="VIP" stroke="hsl(var(--accent))" strokeWidth={2} fillOpacity={1} fill="url(#colorVip)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
