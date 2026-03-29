import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CreditCard, Mic2, Flag, Gamepad2, Crown, Star, TrendingUp } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { useGetAdminStats } from "@workspace/api-client-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { useTheme } from "@/contexts/ThemeContext";

const DAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function getDayName(dateStr: string) {
  const d = new Date(dateStr);
  return DAYS_AR[d.getDay()] || dateStr;
}

export default function Dashboard() {
  const { data: stats, isLoading } = useGetAdminStats();
  const { theme } = useTheme();

  const mockChartData = [
    { date: "الاثنين", users: 320, revenue: 2200, matches: 85 },
    { date: "الثلاثاء", users: 410, revenue: 3100, matches: 110 },
    { date: "الأربعاء", users: 550, revenue: 4800, matches: 145 },
    { date: "الخميس", users: 390, revenue: 3600, matches: 98 },
    { date: "الجمعة", users: 620, revenue: 5500, matches: 168 },
    { date: "السبت", users: 780, revenue: 7200, matches: 220 },
    { date: "الأحد", users: 490, revenue: 4100, matches: 130 },
  ];

  const chartData = stats?.chartData?.length
    ? stats.chartData.map((d: any) => ({ ...d, date: getDayName(d.date) }))
    : mockChartData;

  const statCards = [
    {
      title: "إجمالي المستخدمين",
      value: formatNumber(stats?.totalUsers ?? 12450),
      subValue: `+${formatNumber(stats?.newUsersToday ?? 54)} اليوم`,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    {
      title: "إجمالي الإيرادات",
      value: `$${formatNumber(stats?.totalRevenue ?? 45231)}`,
      subValue: "+8.2% هذا الشهر",
      icon: CreditCard,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      title: "الغرف النشطة",
      value: formatNumber(stats?.activeRooms ?? 84),
      subValue: `${formatNumber(stats?.activeLivestreams ?? 12)} بث مباشر`,
      icon: Mic2,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
    },
    {
      title: "البلاغات المعلقة",
      value: formatNumber(stats?.pendingReports ?? 12),
      subValue: "تحتاج مراجعة",
      icon: Flag,
      color: "text-rose-400",
      bg: "bg-rose-500/10",
      border: "border-rose-500/20",
    },
    {
      title: "مستخدمو VIP",
      value: formatNumber(stats?.vipUsers ?? 1830),
      subValue: "+4.5% هذا الأسبوع",
      icon: Crown,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20",
    },
    {
      title: "التطابقات الكلية",
      value: formatNumber(stats?.totalMatches ?? 38920),
      subValue: "نجاح التطبيق",
      icon: Star,
      color: "text-pink-400",
      bg: "bg-pink-500/10",
      border: "border-pink-500/20",
    },
  ];

  return (
    <AdminLayout>
      {/* Page title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">نظرة عامة 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">مرحباً بك في لوحة إدارة {theme.appName}</p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl px-4 py-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <span className="text-sm text-primary font-semibold">النمو هذا الأسبوع: +12.5%</span>
        </div>
      </div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-28 bg-card/50 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {statCards.map((stat, i) => (
            <Card key={i} className={`relative overflow-hidden border ${stat.border} group hover:border-primary/30 transition-all duration-300`}>
              <CardContent className="p-5 flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-muted-foreground mb-1">{stat.title}</p>
                  <h3 className="text-2xl font-black text-white">{stat.value}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{stat.subValue}</p>
                </div>
                <div className={`p-3 rounded-2xl ${stat.bg} shrink-0`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold">تحليل الإيرادات (آخر 7 أيام)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 11}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 11}} tickFormatter={(v) => `$${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '10px', fontFamily: 'Cairo' }} />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold">نمو المستخدمين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 10}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 11}} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '10px', fontFamily: 'Cairo' }} />
                  <Bar dataKey="users" fill="hsl(var(--accent))" radius={[6,6,0,0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-bold text-white mb-4">إجراءات سريعة</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Users, label: "إدارة المستخدمين", href: "/users", color: "from-blue-500 to-blue-600" },
            { icon: Flag, label: "مراجعة البلاغات", href: "/reports", color: "from-rose-500 to-rose-600" },
            { icon: Gamepad2, label: "إدارة الألعاب", href: "/games", color: "from-purple-500 to-purple-600" },
            { icon: CreditCard, label: "تقارير الإيرادات", href: "/revenue", color: "from-emerald-500 to-emerald-600" },
          ].map((action, i) => (
            <a key={i} href={action.href} className="group">
              <div className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-card/50 border border-white/5 hover:border-primary/30 transition-all duration-200 hover:bg-card/80 cursor-pointer">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-semibold text-white/80 text-center">{action.label}</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
