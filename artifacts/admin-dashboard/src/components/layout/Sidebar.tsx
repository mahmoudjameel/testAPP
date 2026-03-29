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
  LogOut
} from "lucide-react";
import { clearToken } from "@/lib/fetch-interceptor";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Users, label: "Users", href: "/users" },
  { icon: Flag, label: "Reports", href: "/reports" },
  { icon: Mic2, label: "Rooms", href: "/rooms" },
  { icon: Video, label: "Livestreams", href: "/livestreams" },
  { icon: Gift, label: "Gifts", href: "/gifts" },
  { icon: Coins, label: "Coin Packages", href: "/coin-packages" },
  { icon: Crown, label: "VIP Plans", href: "/vip-plans" },
  { icon: Building2, label: "Agencies", href: "/agencies" },
  { icon: LineChart, label: "Revenue", href: "/revenue" },
  { icon: ShieldAlert, label: "Moderation", href: "/moderation" },
];

export function Sidebar() {
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    clearToken();
    setLocation("/login");
  };

  return (
    <aside className="w-64 border-r border-white/5 bg-card/50 backdrop-blur-xl flex flex-col h-screen sticky top-0 left-0 hidden md:flex shrink-0">
      <div className="h-16 flex items-center px-6 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-lg tracking-wide text-white">SocialAdmin</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-1 custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
                isActive 
                  ? "bg-primary/10 text-primary shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
              {item.label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.8)]" />
              )}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 group-hover:text-destructive transition-colors" />
          Logout
        </button>
      </div>
    </aside>
  );
}
