import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminGetVipPlans, VipPlan } from "@workspace/api-client-react";
import { Crown } from "lucide-react";

export default function VipPlansPage() {
  const { data } = useAdminGetVipPlans();

  const mockPlans: VipPlan[] = data?.plans || [
    { id: "1", level: "bronze", name: "Bronze Member", monthlyPrice: 9.99, dailyCoins: 10, unlimitedLikes: false },
    { id: "2", level: "silver", name: "Silver Member", monthlyPrice: 19.99, dailyCoins: 50, unlimitedLikes: true },
    { id: "3", level: "gold", name: "Gold VIP", monthlyPrice: 49.99, dailyCoins: 200, unlimitedLikes: true },
  ];

  const colors = {
    bronze: "from-amber-700 to-amber-900 border-amber-700/50",
    silver: "from-slate-300 to-slate-500 border-slate-400/50 text-black",
    gold: "from-yellow-400 to-yellow-600 border-yellow-500/50 text-black"
  };

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-yellow-500/10 rounded-2xl">
          <Crown className="w-8 h-8 text-yellow-500" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">VIP Subscription Plans</h1>
          <p className="text-muted-foreground mt-1">View active membership tiers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
        {mockPlans.map(plan => (
          <Card key={plan.id} className={`overflow-hidden border-2 ${colors[plan.level].split(' ')[2]}`}>
            <div className={`p-6 bg-gradient-to-br ${colors[plan.level]} flex items-center justify-center`}>
              <Crown className="w-12 h-12 mb-2" />
            </div>
            <CardContent className="p-6 text-center">
              <h3 className="text-2xl font-bold text-white mb-1 uppercase tracking-wider">{plan.name}</h3>
              <p className="text-4xl font-black my-4">${plan.monthlyPrice}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
              
              <ul className="text-left space-y-3 mt-6 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">✓ {plan.dailyCoins} Daily Free Coins</li>
                <li className="flex items-center gap-2">{plan.unlimitedLikes ? '✓' : '✗'} Unlimited Likes</li>
                <li className="flex items-center gap-2">✓ Ad-free experience</li>
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </AdminLayout>
  );
}
