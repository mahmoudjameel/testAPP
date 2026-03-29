import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Coins, ToggleLeft, ToggleRight, Search, PackageX } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Gift {
  id: string;
  name: string;
  emoji: string;
  price: number;
  category: "basic" | "special" | "luxury" | "premium";
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
}

const CATEGORIES: Record<string, { label: string; color: string; bg: string }> = {
  basic:   { label: "أساسية",  color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20" },
  special: { label: "خاصة",   color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  premium: { label: "مميزة",  color: "text-pink-400",   bg: "bg-pink-500/10 border-pink-500/20" },
  luxury:  { label: "فاخرة",  color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
};

const EMOJI_OPTIONS = [
  "❤️","🌹","🎁","🔥","🎵","🎂","👑","💎","🦋","🚀",
  "⛵","🚗","✈️","🏰","🌟","💝","🌈","🦄","💐","🔮",
  "🎪","💫","🎊","🎀","🏆","🍀","⭐","🌸","💌","🎶",
  "🌙","☀️","🌊","🦁","🐉","🎯","🎮","💡","🌺","🍓",
];

const API_BASE = import.meta.env.VITE_API_URL || "";

async function apiRequest(path: string, options?: RequestInit) {
  const token = localStorage.getItem("admin_token") || "demo_admin_token";
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(options?.headers || {}) },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Confirm Delete Dialog ─────────────────────────────────────────────────────

function ConfirmDeleteDialog({ gift, onConfirm, onCancel }: { gift: Gift; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Dialog open onOpenChange={onCancel}>
      <DialogContent onClose={onCancel} dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">حذف الهدية</DialogTitle>
        </DialogHeader>
        <div className="py-4 text-center">
          <div className="text-6xl mb-3">{gift.emoji}</div>
          <p className="text-white font-bold text-lg">{gift.name}</p>
          <p className="text-muted-foreground text-sm mt-2">هل أنت متأكد من حذف هذه الهدية؟ لا يمكن التراجع عن هذا الإجراء.</p>
        </div>
        <DialogFooter className="flex gap-2 justify-start">
          <Button variant="destructive" onClick={onConfirm}>حذف نهائياً</Button>
          <Button variant="ghost" onClick={onCancel}>إلغاء</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Gift Form ────────────────────────────────────────────────────────────────

interface GiftFormData {
  name: string;
  emoji: string;
  price: number;
  category: string;
  sortOrder: number;
  isActive: boolean;
}

function GiftFormDialog({ gift, onClose, onSave }: {
  gift: Gift | null;
  onClose: () => void;
  onSave: (data: GiftFormData) => void;
}) {
  const isEdit = !!gift;
  const [form, setForm] = useState<GiftFormData>({
    name: gift?.name || "",
    emoji: gift?.emoji || "❤️",
    price: gift?.price || 10,
    category: gift?.category || "basic",
    sortOrder: gift?.sortOrder || 0,
    isActive: gift?.isActive ?? true,
  });

  const set = (key: keyof GiftFormData, val: any) => setForm(p => ({ ...p, [key]: val }));

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent onClose={onClose} dir="rtl" className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-right">{isEdit ? "تعديل الهدية" : "إضافة هدية جديدة"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Preview */}
          <div className="flex items-center justify-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
            <div className="text-5xl">{form.emoji}</div>
            <div className="text-right">
              <p className="text-white font-bold text-lg">{form.name || "اسم الهدية"}</p>
              <div className="flex items-center gap-1 mt-1">
                <Coins className="w-4 h-4 text-yellow-400" />
                <span className="text-yellow-400 font-bold">{form.price} كوينز</span>
              </div>
              <span className={`text-xs mt-1 ${CATEGORIES[form.category]?.color || "text-muted-foreground"}`}>
                {CATEGORIES[form.category]?.label || form.category}
              </span>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-white">اسم الهدية *</label>
            <Input
              value={form.name}
              onChange={e => set("name", e.target.value)}
              placeholder="مثال: ورد الربيع"
              className="bg-black/30"
              dir="rtl"
            />
          </div>

          {/* Emoji picker */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-white">الإيموجي *</label>
            <div className="flex gap-1.5 flex-wrap p-3 bg-black/20 rounded-xl border border-white/10">
              {EMOJI_OPTIONS.map(em => (
                <button
                  key={em}
                  onClick={() => set("emoji", em)}
                  className={`w-9 h-9 rounded-xl text-xl flex items-center justify-center transition-all ${
                    form.emoji === em
                      ? "bg-primary/30 border-2 border-primary scale-110"
                      : "bg-white/5 hover:bg-white/10 border border-transparent"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
            <div className="flex gap-2 items-center mt-1">
              <span className="text-xs text-muted-foreground">أو أدخل إيموجي مخصص:</span>
              <Input
                value={form.emoji}
                onChange={e => set("emoji", e.target.value)}
                className="bg-black/30 w-20 text-center"
                maxLength={4}
              />
            </div>
          </div>

          {/* Price + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white">السعر (كوينز) *</label>
              <Input
                type="number"
                min={1}
                value={form.price}
                onChange={e => set("price", Number(e.target.value))}
                className="bg-black/30"
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white">الفئة *</label>
              <select
                value={form.category}
                onChange={e => set("category", e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-white/10 bg-black/30 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary"
                dir="rtl"
              >
                {Object.entries(CATEGORIES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort order + Active */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white">الترتيب</label>
              <Input
                type="number"
                min={1}
                value={form.sortOrder}
                onChange={e => set("sortOrder", Number(e.target.value))}
                className="bg-black/30"
                dir="ltr"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white">الحالة</label>
              <button
                onClick={() => set("isActive", !form.isActive)}
                className={`w-full h-9 flex items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all ${
                  form.isActive
                    ? "border-green-500/30 bg-green-500/10 text-green-400"
                    : "border-red-500/30 bg-red-500/10 text-red-400"
                }`}
              >
                {form.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                {form.isActive ? "مفعّلة" : "معطّلة"}
              </button>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2 justify-start">
          <Button
            onClick={() => onSave(form)}
            disabled={!form.name || !form.emoji || form.price < 1}
            className="bg-primary hover:bg-primary/90"
          >
            {isEdit ? "حفظ التغييرات" : "إضافة الهدية"}
          </Button>
          <Button variant="ghost" onClick={onClose}>إلغاء</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function GiftsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<string>("all");
  const [editGift, setEditGift] = useState<Gift | null | undefined>(undefined); // undefined = closed, null = creating
  const [deleteTarget, setDeleteTarget] = useState<Gift | null>(null);

  // Queries
  const { data, isLoading, error } = useQuery<{ gifts: Gift[] }>({
    queryKey: ["/api/gifts/admin/all"],
    queryFn: () => apiRequest("/api/gifts/admin/all"),
    retry: 1,
    // Fallback seed data shown until API loads
    placeholderData: { gifts: [
      { id: "gift_1", name: "قلب",    emoji: "❤️", price: 10,   category: "basic",   isActive: true,  sortOrder: 1  },
      { id: "gift_2", name: "وردة",   emoji: "🌹", price: 25,   category: "basic",   isActive: true,  sortOrder: 2  },
      { id: "gift_3", name: "هدية",   emoji: "🎁", price: 50,   category: "basic",   isActive: true,  sortOrder: 3  },
      { id: "gift_4", name: "تاج",    emoji: "👑", price: 200,  category: "special", isActive: true,  sortOrder: 4  },
      { id: "gift_5", name: "ماس",    emoji: "💎", price: 500,  category: "special", isActive: true,  sortOrder: 5  },
      { id: "gift_6", name: "صاروخ",  emoji: "🚀", price: 800,  category: "special", isActive: false, sortOrder: 6  },
      { id: "gift_7", name: "يخت",    emoji: "⛵", price: 2000, category: "luxury",  isActive: true,  sortOrder: 7  },
      { id: "gift_8", name: "قصر",    emoji: "🏰", price: 5000, category: "luxury",  isActive: true,  sortOrder: 8  },
    ]},
  });

  const createMutation = useMutation({
    mutationFn: (body: GiftFormData) => apiRequest("/api/gifts/admin", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/gifts/admin/all"] }); setEditGift(undefined); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<GiftFormData> }) =>
      apiRequest(`/api/gifts/admin/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/gifts/admin/all"] }); setEditGift(undefined); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/gifts/admin/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/gifts/admin/all"] }); setDeleteTarget(null); },
  });

  const toggleActive = (gift: Gift) => {
    updateMutation.mutate({ id: gift.id, body: { isActive: !gift.isActive } });
  };

  const handleSave = (form: GiftFormData) => {
    if (editGift === null) {
      createMutation.mutate(form);
    } else if (editGift) {
      updateMutation.mutate({ id: editGift.id, body: form });
    }
  };

  const gifts = data?.gifts || [];
  const filtered = gifts
    .filter(g => filterCat === "all" || g.category === filterCat)
    .filter(g => !search || g.name.includes(search) || g.emoji.includes(search));

  const stats = {
    total: gifts.length,
    active: gifts.filter(g => g.isActive).length,
    basic: gifts.filter(g => g.category === "basic").length,
    luxury: gifts.filter(g => g.category === "luxury").length,
  };

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-pink-500/10 rounded-2xl border border-pink-500/20">
            <span className="text-2xl">🎁</span>
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">الهدايا الافتراضية</h1>
            <p className="text-muted-foreground text-sm mt-0.5">إدارة الهدايا وتحديد أسعارها بالكوينز</p>
          </div>
        </div>
        <Button onClick={() => setEditGift(null)} className="bg-primary hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> إضافة هدية
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "إجمالي الهدايا", value: stats.total, icon: "🎁", color: "text-pink-400" },
          { label: "هدايا مفعّلة", value: stats.active, icon: "✅", color: "text-green-400" },
          { label: "أساسية", value: stats.basic, icon: "💙", color: "text-blue-400" },
          { label: "فاخرة", value: stats.luxury, icon: "👑", color: "text-yellow-400" },
        ].map((s, i) => (
          <Card key={i}>
            <CardContent className="p-4 flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="بحث عن هدية..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-black/30 pr-10"
            dir="rtl"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {[{ key: "all", label: "الكل" }, ...Object.entries(CATEGORIES).map(([k, v]) => ({ key: k, label: v.label }))].map(c => (
            <button
              key={c.key}
              onClick={() => setFilterCat(c.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterCat === c.key
                  ? "bg-primary text-white"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Gifts grid */}
      {isLoading ? (
        <div className="h-48 flex items-center justify-center text-muted-foreground">جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <PackageX className="w-12 h-12 opacity-30" />
          <p>لا توجد هدايا تطابق الفلتر</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map(gift => (
              <Card
                key={gift.id}
                className={`text-center group relative transition-all duration-200 hover:border-primary/30 ${
                  !gift.isActive ? "opacity-50" : ""
                }`}
              >
                {/* Active badge */}
                {!gift.isActive && (
                  <div className="absolute top-2 left-2 bg-red-500/80 text-white text-[9px] rounded-md px-1.5 py-0.5 font-bold">
                    معطّل
                  </div>
                )}

                <CardContent className="p-4">
                  {/* Emoji */}
                  <div className={`w-14 h-14 mx-auto mb-2 rounded-full flex items-center justify-center text-3xl border transition-transform group-hover:scale-110 ${
                    CATEGORIES[gift.category]?.bg || "bg-white/5 border-white/5"
                  }`}>
                    {gift.emoji}
                  </div>

                  <h3 className="font-bold text-white text-sm mb-1">{gift.name}</h3>

                  {/* Price */}
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Coins className="w-3 h-3 text-yellow-500" />
                    <span className="text-yellow-400 font-bold text-sm">{gift.price.toLocaleString()}</span>
                  </div>

                  {/* Category */}
                  <span className={`text-[10px] font-semibold ${CATEGORIES[gift.category]?.color || "text-muted-foreground"}`}>
                    {CATEGORIES[gift.category]?.label || gift.category}
                  </span>

                  {/* Actions (shown on hover) */}
                  <div className="flex gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => toggleActive(gift)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        gift.isActive
                          ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                          : "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                      }`}
                    >
                      {gift.isActive ? <ToggleRight className="w-3 h-3 mx-auto" /> : <ToggleLeft className="w-3 h-3 mx-auto" />}
                    </button>
                    <button
                      onClick={() => setEditGift(gift)}
                      className="flex-1 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-all"
                    >
                      <Pencil className="w-3 h-3 mx-auto" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(gift)}
                      className="flex-1 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                    >
                      <Trash2 className="w-3 h-3 mx-auto" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}

          {/* Add new card */}
          <button
            onClick={() => setEditGift(null)}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all group min-h-[160px]"
          >
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground">هدية جديدة</span>
          </button>
        </div>
      )}

      {/* Dialogs */}
      {editGift !== undefined && (
        <GiftFormDialog
          gift={editGift}
          onClose={() => setEditGift(undefined)}
          onSave={handleSave}
        />
      )}
      {deleteTarget && (
        <ConfirmDeleteDialog
          gift={deleteTarget}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </AdminLayout>
  );
}
