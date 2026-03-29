import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  Flag, 
  Mic2, 
  Video, 
  Gift, 
  Coins, 
  Crown, 
  Building2, 
  LineChart, 
  ShieldAlert,
  LogOut,
  Gamepad2,
  Settings,
  Star,
} from "lucide-react";
import { clearToken } from "@/lib/fetch-interceptor";
import { useTheme } from "@/contexts/ThemeContext";

const menuItems = [
  { icon: LayoutDashboard, label: "لوحة التحكم", href: "/" },
  { icon: Users, label: "المستخدمون", href: "/users" },
  { icon: Flag, label: "البلاغات", href: "/reports" },
  { icon: Mic2, label: "الغرف الصوتية", href: "/rooms" },
  { icon: Video, label: "البث المباشر", href: "/livestreams" },
  { icon: Gamepad2, label: "الألعاب", href: "/games" },
  { icon: Gift, label: "الهدايا", href: "/gifts" },
  { icon: Coins, label: "حزم الكوينز", href: "/coin-packages" },
  { icon: Crown, label: "خطط VIP", href: "/vip-plans" },
  { icon: Building2, label: "الوكالات", href: "/agencies" },
  { icon: LineChart, label: "الإيرادات", href: "/revenue" },
  { icon: Settings, label: "إعدادات التطبيق", href: "/settings" },
];

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { theme } = useTheme();

  const handleLogout = () => {
    clearToken();
    setLocation("/login");
  };

  return (
    <aside className="w-64 border-l border-white/5 bg-card/50 backdrop-blur-xl flex flex-col h-screen sticky top-0 right-0 hidden md:flex shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
            <Star className="w-5 h-5 text-white fill-white" />
          </div>
          <div>
            <span className="font-bold text-lg text-white leading-none">{theme.appName}</span>
            <p className="text-[10px] text-muted-foreground">لوحة الإدارة</p>
          </div>
        </div>
      </div>
      
      {/* Menu */}
      <div className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-0.5 custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
                isActive 
                  ? "bg-primary/15 text-primary shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5 transition-colors shrink-0", isActive ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
              <span className="flex-1">{item.label}</span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.8)]" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-white/5 space-y-1">
        <div className="px-3 py-2 rounded-xl bg-white/5 mb-2">
          <p className="text-xs font-semibold text-white">المشرف العام</p>
          <p className="text-[11px] text-muted-foreground">admin@njik.sa</p>
        </div>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 group-hover:text-destructive transition-colors" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
}
