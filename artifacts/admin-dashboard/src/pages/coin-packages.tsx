import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAdminGetCoinPackages, useAdminCreateCoinPackage, CoinPackage } from "@workspace/api-client-react";
import { Coins, Plus } from "lucide-react";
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
    } catch (e) {
      console.error(e);
    }
  };

  const mockPackages: CoinPackage[] = data?.packages || [
    { id: "1", name: "Starter", coins: 100, price: 0.99, currency: "USD" },
    { id: "2", name: "Popular", coins: 500, bonusCoins: 50, price: 4.99, currency: "USD", isPopular: true },
  ];

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 rounded-2xl">
            <Coins className="w-8 h-8 text-yellow-500" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Coin Packages</h1>
            <p className="text-muted-foreground mt-1">Manage in-app currency bundles.</p>
          </div>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2 bg-yellow-500 hover:bg-yellow-600 text-black">
          <Plus className="w-4 h-4" /> Create Package
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockPackages.map(p => (
          <Card key={p.id} className={`relative ${p.isPopular ? 'border-yellow-500/50 shadow-yellow-500/10' : ''}`}>
            {p.isPopular && <div className="absolute top-0 right-0 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">POPULAR</div>}
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-bold text-white mb-2">{p.name}</h3>
              <div className="flex items-center justify-center gap-2 mb-4">
                <Coins className="w-6 h-6 text-yellow-500" />
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-yellow-600">{p.coins}</span>
              </div>
              {p.bonusCoins && <p className="text-emerald-400 text-sm mb-4">+{p.bonusCoins} Bonus Coins!</p>}
              <Button className="w-full mt-4" variant="outline">${p.price}</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Coin Package</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm">Package Name</label>
              <Input value={pkg.name} onChange={e => setPkg({...pkg, name: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Coins</label>
                <Input type="number" value={pkg.coins} onChange={e => setPkg({...pkg, coins: Number(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Price (USD)</label>
                <Input type="number" step="0.01" value={pkg.price} onChange={e => setPkg({...pkg, price: Number(e.target.value)})} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!pkg.name || createMutation.isPending}>Save Package</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
