import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAdminGetGifts, useAdminCreateGift, Gift } from "@workspace/api-client-react";
import { Gift as GiftIcon, Plus, Coins } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const GIFT_EMOJIS = ["🌹", "💎", "🏆", "🚀", "👑", "💝", "🎁", "🌟", "🦋", "🔮", "🎪", "💫", "🌈", "🦄", "💐"];

const CATEGORIES: Record<string, string> = {
  basic: "أساسية",
  premium: "مميزة",
  luxury: "فاخرة",
  special: "خاصة",
};

export default function GiftsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetGifts();
  const createMutation = useAdminCreateGift();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newGift, setNewGift] = useState({ name: "", emoji: "🌹", price: 10, category: "basic" });

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync({ data: newGift });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/gifts'] });
      setIsCreateOpen(false);
      setNewGift({ name: "", emoji: "🌹", price: 10, category: "basic" });
    } catch {}
  };

  const mockGifts: Gift[] = data?.gifts || [
    { id: "1", name: "وردة", price: 10, category: "basic" },
    { id: "2", name: "ألماس", price: 1000, category: "luxury" },
    { id: "3", name: "كأس", price: 500, category: "premium" },
    { id: "4", name: "تاج", price: 2000, category: "luxury" },
    { id: "5", name: "صاروخ", price: 800, category: "premium" },
    { id: "6", name: "فراشة", price: 50, category: "basic" },
    { id: "7", name: "نجمة", price: 300, category: "premium" },
    { id: "8", name: "قلب", price: 25, category: "basic" },
  ];

  const getEmoji = (gift: Gift) => {
    const idx = parseInt(gift.id) % GIFT_EMOJIS.length;
    return GIFT_EMOJIS[idx] || "🎁";
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-pink-500/10 rounded-2xl border border-pink-500/20">
            <GiftIcon className="w-7 h-7 text-pink-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">الهدايا الافتراضية</h1>
            <p className="text-muted-foreground text-sm mt-0.5">إدارة الهدايا وتحديد أسعارها</p>
          </div>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="bg-primary hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> إضافة هدية
        </Button>
      </div>

      {isLoading
        ? <div className="h-48 flex items-center justify-center text-muted-foreground">جاري التحميل...</div>
        : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {mockGifts.map(gift => (
              <Card key={gift.id} className="text-center group hover:border-primary/30 transition-all duration-200">
                <CardContent className="p-5">
                  <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full flex items-center justify-center text-3xl group-hover:scale-110 transition-transform border border-white/5">
                    {getEmoji(gift)}
                  </div>
                  <h3 className="font-bold text-white text-sm">{gift.name}</h3>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <Coins className="w-3.5 h-3.5 text-yellow-500" />
                    <span className="text-yellow-400 font-bold text-sm font-mono">{gift.price}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 block">
                    {CATEGORIES[gift.category] || gift.category}
                  </span>
                </CardContent>
              </Card>
            ))}

            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">هدية جديدة</span>
            </button>
          </div>
        )
      }

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent onClose={() => setIsCreateOpen(false)} dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة هدية جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white">اسم الهدية</label>
              <Input value={newGift.name} onChange={e => setNewGift({...newGift, name: e.target.value})} placeholder="مثال: ورد الربيع..." className="bg-black/30" dir="rtl" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white">الإيموجي</label>
              <div className="flex gap-2 flex-wrap">
                {GIFT_EMOJIS.map(em => (
                  <button key={em} onClick={() => setNewGift({...newGift, emoji: em})}
                    className={`w-9 h-9 rounded-xl text-xl flex items-center justify-center transition-all ${newGift.emoji === em ? "bg-primary/20 border-2 border-primary" : "bg-white/5 hover:bg-white/10 border border-transparent"}`}>
                    {em}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white">السعر (كوينز)</label>
                <Input type="number" value={newGift.price} onChange={e => setNewGift({...newGift, price: Number(e.target.value)})} className="bg-black/30" dir="ltr" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white">الفئة</label>
                <select value={newGift.category} onChange={e => setNewGift({...newGift, category: e.target.value})} className="w-full h-9 px-3 rounded-xl border border-white/10 bg-black/30 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary" dir="rtl">
                  {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-2 justify-start">
            <Button onClick={handleCreate} disabled={!newGift.name || createMutation.isPending} className="bg-primary hover:bg-primary/90">إضافة الهدية</Button>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>إلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
