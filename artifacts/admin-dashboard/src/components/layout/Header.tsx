import { useState, useEffect } from "react";
import { Bell, Search, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";

export function Header() {
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
  }, [isRTL]);

  return (
    <header className="h-16 border-b border-white/5 bg-card/30 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search users, rooms, or reports..." 
            className="pl-9 bg-black/20 border-white/5 focus-visible:ring-1 h-9 rounded-full"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => setIsRTL(!isRTL)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors"
          title="Toggle LTR/RTL"
        >
          <Globe className="w-5 h-5" />
          <span className="hidden sm:inline-block">{isRTL ? "عربي" : "EN"}</span>
        </button>

        <button className="relative p-2 rounded-full text-muted-foreground hover:bg-white/5 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
        </button>

        <div className="w-px h-6 bg-white/10 mx-2" />

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-white leading-none">Super Admin</p>
            <p className="text-xs text-muted-foreground mt-1">System Owner</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-accent to-primary p-[2px]">
            <div className="w-full h-full rounded-full bg-card flex items-center justify-center border border-black/50">
              <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">SA</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
