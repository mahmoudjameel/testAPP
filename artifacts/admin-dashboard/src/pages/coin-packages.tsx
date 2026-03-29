import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAdminGetCoinPackages, useAdminCreateCoinPackage, CoinPackage } from "@workspace/api-client-react";
import { Coins, Plus, Zap } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function CoinPackagesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetCoinPackages();
  const createMutation = useAdminCreateCoinPackage();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [pkg, setPkg] = useState({ name: "", coins: 100, price: 0.99, currency: "USD" });

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync({ data: pkg });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coin-packages'] });
      setIsCreateOpen(false);
      setPkg({ name: "", coins: 100, price: 0.99, currency: "USD" });
    } catch {}
  };

  const mockPackages: CoinPackage[] = data?.packages || [
    { id: "1", name: "حزمة البداية", coins: 100, price: 0.99, currency: "USD" },
    { id: "2", name: "الأكثر شيوعاً", coins: 500, bonusCoins: 50, price: 4.99, currency: "USD", isPopular: true },
    { id: "3", name: "حزمة المميز", coins: 1000, bonusCoins: 200, price: 8.99, currency: "USD" },
    { id: "4", name: "حزمة النجم", coins: 3000, bonusCoins: 800, price: 24.99, currency: "USD" },
    { id: "5", name: "حزمة الملك", coins: 10000, bonusCoins: 3000, price: 79.99, currency: "USD" },
  ];

  const PACKAGE_EMOJIS = ["💰", "⭐", "💎", "👑", "🏆"];

  return (
    <AdminLayout>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 rounded-2xl border border-yellow-500/20">
            <Coins className="w-7 h-7 text-yellow-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">حزم الكوينز</h1>
            <p className="text-muted-foreground text-sm mt-0.5">إدارة باقات العملة الرقمية</p>
          </div>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold gap-2">
          <Plus className="w-4 h-4" /> حزمة جديدة
        </Button>
      </div>

      {isLoading
        ? <div className="h-48 flex items-center justify-center text-muted-foreground">جاري التحميل...</div>
        : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {mockPackages.map((p, idx) => (
              <Card key={p.id} className={`relative overflow-hidden text-center ${p.isPopular ? "border-yellow-500/50 shadow-lg shadow-yellow-500/10" : "border-white/10"}`}>
                {p.isPopular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-[10px] font-black py-1 text-center">
                    الأكثر مبيعاً 🔥
                  </div>
                )}
                <CardContent className={`p-6 ${p.isPopular ? "pt-8" : ""}`}>
                  <div className="text-3xl mb-2">{PACKAGE_EMOJIS[idx] || "💰"}</div>
                  <h3 className="font-black text-white mb-3 text-sm">{p.name}</h3>
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Coins className="w-5 h-5 text-yellow-400" />
                    <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-yellow-600">{p.coins.toLocaleString("ar")}</span>
                  </div>
                  {p.bonusCoins && (
                    <div className="flex items-center justify-center gap-1 mb-2">
                      <Zap className="w-3 h-3 text-emerald-400" />
                      <p className="text-emerald-400 text-xs font-bold">+{p.bonusCoins} مجاناً!</p>
                    </div>
                  )}
                  <Button className="w-full mt-3 font-bold" variant={p.isPopular ? "default" : "outline"} size="sm">
                    ${p.price}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      }

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent onClose={() => setIsCreateOpen(false)} dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء حزمة كوينز جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white">اسم الحزمة</label>
              <Input value={pkg.name} onChange={e => setPkg({...pkg, name: e.target.value})} placeholder="مثال: حزمة البداية..." className="bg-black/30" dir="rtl" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white">عدد الكوينز</label>
                <Input type="number" value={pkg.coins} onChange={e => setPkg({...pkg, coins: Number(e.target.value)})} className="bg-black/30" dir="ltr" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white">السعر (دولار)</label>
                <Input type="number" step="0.01" value={pkg.price} onChange={e => setPkg({...pkg, price: Number(e.target.value)})} className="bg-black/30" dir="ltr" />
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-2 justify-start">
            <Button onClick={handleCreate} disabled={!pkg.name || createMutation.isPending} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold">حفظ الحزمة</Button>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>إلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
