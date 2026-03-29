import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminGetVipPlans, VipPlan } from "@workspace/api-client-react";
import { Crown, Check, X, Coins, Zap, Star } from "lucide-react";

export default function VipPlansPage() {
  const { data } = useAdminGetVipPlans();

  const mockPlans: VipPlan[] = data?.plans || [
    { id: "1", level: "bronze", name: "برونزي", monthlyPrice: 9.99, dailyCoins: 10, unlimitedLikes: false },
    { id: "2", level: "silver", name: "فضي", monthlyPrice: 19.99, dailyCoins: 50, unlimitedLikes: true },
    { id: "3", level: "gold", name: "ذهبي", monthlyPrice: 49.99, dailyCoins: 200, unlimitedLikes: true },
    { id: "4", level: "platinum", name: "بلاتيني", monthlyPrice: 99.99, dailyCoins: 500, unlimitedLikes: true },
  ];

  const planConfig: Record<string, { gradient: string; border: string; icon: string; features: string[] }> = {
    bronze: {
      gradient: "from-amber-700 to-amber-900",
      border: "border-amber-700/40",
      icon: "🥉",
      features: ["ميزات أساسية", "دعم عبر البريد", "وصول محدود"],
    },
    silver: {
      gradient: "from-slate-400 to-slate-600",
      border: "border-slate-400/40",
      icon: "🥈",
      features: ["جميع ميزات البرونزي", "إخفاء الهوية", "تصفية متقدمة"],
    },
    gold: {
      gradient: "from-yellow-400 to-orange-500",
      border: "border-yellow-400/40",
      icon: "👑",
      features: ["جميع ميزات الفضي", "بروفايل مميز", "لقب ذهبي", "فلاتر اللايف"],
    },
    platinum: {
      gradient: "from-cyan-300 to-blue-500",
      border: "border-cyan-300/40",
      icon: "💎",
      features: ["جميع ميزات الذهبي", "أولوية الدعم", "وصول مبكر", "ميزات حصرية"],
    },
  };

  return (
    <AdminLayout>
      <div className="flex items-center gap-4">
        <div className="p-3 bg-yellow-500/10 rounded-2xl border border-yellow-500/20">
          <Crown className="w-7 h-7 text-yellow-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">خطط VIP</h1>
          <p className="text-muted-foreground text-sm mt-0.5">عرض ومتابعة خطط الاشتراك المميز</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {mockPlans.map((plan, idx) => {
          const conf = planConfig[plan.level] || planConfig.bronze;
          const isPopular = plan.level === "gold";
          return (
            <Card key={plan.id} className={`relative overflow-hidden border-2 ${conf.border} hover:scale-[1.02] transition-all duration-300`}>
              {isPopular && (
                <div className="absolute top-3 left-3 bg-primary text-white text-[10px] font-black px-2.5 py-1 rounded-full">
                  الأكثر شيوعاً
                </div>
              )}
              {/* Header */}
              <div className={`p-6 bg-gradient-to-br ${conf.gradient} flex flex-col items-center`}>
                <span className="text-4xl mb-2">{conf.icon}</span>
                <h3 className="text-xl font-black text-white">{plan.name}</h3>
              </div>
              <CardContent className="p-5 text-center">
                <div className="mb-5">
                  <p className="text-3xl font-black text-white">${plan.monthlyPrice}</p>
                  <p className="text-xs text-muted-foreground mt-1">شهرياً</p>
                </div>

                <div className="space-y-2.5 mb-5">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                      <Coins className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-white/80">{plan.dailyCoins} كوينز يومياً</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${plan.unlimitedLikes ? "bg-emerald-500/20" : "bg-red-500/20"}`}>
                      {plan.unlimitedLikes ? <Check className="w-3 h-3 text-emerald-400" /> : <X className="w-3 h-3 text-red-400" />}
                    </div>
                    <span className="text-white/80">لايكات غير محدودة</span>
                  </div>
                  {conf.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        {i === 0 ? <Zap className="w-3 h-3 text-primary" /> : <Star className="w-3 h-3 text-primary" />}
                      </div>
                      <span className="text-white/70 text-xs">{f}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AdminLayout>
  );
}
