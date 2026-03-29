import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAdminGetGifts, useAdminCreateGift, Gift } from "@workspace/api-client-react";
import { Gift as GiftIcon, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function GiftsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetGifts();
  const createMutation = useAdminCreateGift();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newGift, setNewGift] = useState({ name: "", price: 10, category: "basic" });

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync({ data: newGift });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/gifts'] });
      setIsCreateOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const mockGifts: Gift[] = data?.gifts || [
    { id: "1", name: "Rose", price: 10, category: "basic" },
    { id: "2", name: "Diamond", price: 1000, category: "luxury" },
  ];

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-pink-500/10 rounded-2xl">
            <GiftIcon className="w-8 h-8 text-pink-500" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Gift Inventory</h1>
            <p className="text-muted-foreground mt-1">Manage virtual gifts and pricing.</p>
          </div>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Add Gift
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {mockGifts.map(gift => (
          <Card key={gift.id} className="text-center group">
            <CardContent className="p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-white/5 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <GiftIcon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-medium text-white">{gift.name}</h3>
              <p className="text-yellow-500 font-mono mt-1">{gift.price} Coins</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Gift</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Gift Name</label>
              <Input 
                value={newGift.name} 
                onChange={e => setNewGift({...newGift, name: e.target.value})} 
                placeholder="e.g. Sports Car"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Price (Coins)</label>
              <Input 
                type="number" 
                value={newGift.price} 
                onChange={e => setNewGift({...newGift, price: Number(e.target.value)})} 
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newGift.name || createMutation.isPending}>Create Gift</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
