import { Bell, Search, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts/ThemeContext";

export function Header() {
  const { theme } = useTheme();

  return (
    <header className="h-14 border-b border-white/5 bg-card/30 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Right: Search */}
      <div className="flex-1 max-w-sm">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="بحث في المستخدمين والغرف..." 
            className="pr-9 bg-black/20 border-white/5 focus-visible:ring-1 h-9 rounded-full text-sm"
            dir="rtl"
          />
        </div>
      </div>

      {/* Left: Actions */}
      <div className="flex items-center gap-3">
        {/* Online indicator */}
        <div className="hidden sm:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-xs text-emerald-400 font-semibold">متصل</span>
        </div>

        {/* Notification bell */}
        <button className="relative p-2 rounded-full text-muted-foreground hover:bg-white/5 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
        </button>

        <div className="w-px h-6 bg-white/10" />

        {/* Admin avatar */}
        <div className="flex items-center gap-2">
          <div className="text-left hidden sm:block">
            <p className="text-sm font-bold text-white leading-none">المشرف العام</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{theme.appName}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-accent to-primary p-[2px] shrink-0">
            <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
              <span className="text-sm font-bold text-white">م</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
