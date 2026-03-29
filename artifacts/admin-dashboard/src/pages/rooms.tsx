import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAdminGetRooms, useAdminCloseRoom, Room } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Mic2, XCircle, Plus, Users, Headphones } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const ROOM_THEMES = [
  { id: "galaxy", name: "مجرة", emoji: "🌌", colors: "from-purple-600 to-indigo-600", bg: "bg-purple-500/10" },
  { id: "ocean", name: "المحيط", emoji: "🌊", colors: "from-cyan-500 to-blue-600", bg: "bg-cyan-500/10" },
  { id: "sunset", name: "غروب", emoji: "🌅", colors: "from-orange-500 to-pink-600", bg: "bg-orange-500/10" },
  { id: "forest", name: "الغابة", emoji: "🌲", colors: "from-green-500 to-emerald-600", bg: "bg-green-500/10" },
  { id: "neon", name: "نيون", emoji: "💜", colors: "from-pink-500 to-purple-600", bg: "bg-pink-500/10" },
  { id: "desert", name: "الصحراء", emoji: "🏜️", colors: "from-yellow-500 to-orange-600", bg: "bg-yellow-500/10" },
  { id: "aurora", name: "الشفق", emoji: "🌠", colors: "from-teal-400 to-purple-500", bg: "bg-teal-500/10" },
  { id: "fire", name: "النار", emoji: "🔥", colors: "from-red-500 to-orange-500", bg: "bg-red-500/10" },
];

const ROOM_CATEGORIES = ["عام", "موسيقى", "نقاش", "ترفيه", "رياضة", "ديني", "تعليمي"];

export default function RoomsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetRooms();
  const closeMutation = useAdminCloseRoom();
  const [showCreate, setShowCreate] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: "", category: "عام", theme: "galaxy", maxSeats: 8 });

  const handleClose = async (id: string) => {
    try {
      await closeMutation.mutateAsync({ roomId: id });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/rooms'] });
    } catch {}
  };

  const mockRooms: Room[] = data?.rooms || [
    { id: "r1", name: "غرفة الروح الموسيقية", owner: { id: "1", displayName: "أحمد", gender: "male", country: "SA", vipLevel: "gold", role: "user" }, listenerCount: 128, isLive: true, createdAt: new Date().toISOString() },
    { id: "r2", name: "نقاشات المساء", owner: { id: "2", displayName: "نور", gender: "female", country: "AE", vipLevel: "none", role: "user" }, listenerCount: 45, isLive: true, createdAt: new Date().toISOString() },
    { id: "r3", name: "كرة القدم", owner: { id: "3", displayName: "محمد", gender: "male", country: "KW", vipLevel: "none", role: "user" }, listenerCount: 256, isLive: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
  ];

  const columns: ColumnDef<Room>[] = [
    {
      accessorKey: "name",
      header: "اسم الغرفة",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
            <Mic2 className="w-4 h-4 text-purple-400" />
          </div>
          <span className="font-semibold text-white">{row.original.name}</span>
        </div>
      )
    },
    { accessorKey: "owner.displayName", header: "المضيف" },
    {
      accessorKey: "listenerCount",
      header: "المستمعون",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Headphones className="w-4 h-4 text-muted-foreground" />
          <span className="font-mono bg-white/5 px-2 py-0.5 rounded text-primary text-sm">{row.original.listenerCount}</span>
        </div>
      )
    },
    {
      accessorKey: "isLive",
      header: "الحالة",
      cell: ({ row }) => row.original.isLive
        ? <span className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> مباشر</span>
        : <span className="flex items-center gap-1.5 text-muted-foreground text-sm"><span className="w-2 h-2 rounded-full bg-muted-foreground" /> متوقف</span>
    },
    {
      id: "actions",
      header: "الإجراءات",
      cell: ({ row }) => (
        <Button size="sm" variant="destructive" onClick={() => handleClose(row.original.id)} className="text-xs">
          <XCircle className="w-3.5 h-3.5 ml-1.5" /> إغلاق
        </Button>
      )
    }
  ];

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
            <Mic2 className="w-7 h-7 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">الغرف الصوتية</h1>
            <p className="text-muted-foreground text-sm mt-0.5">مراقبة وإدارة الغرف الحية</p>
          </div>
        </div>
        <Button onClick={() => setShowCreate(true)} className="bg-primary hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> إنشاء غرفة
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "غرف نشطة", value: mockRooms.filter(r => r.isLive).length, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "إجمالي المستمعين", value: mockRooms.reduce((s, r) => s + r.listenerCount, 0), color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "الغرف الكلية", value: mockRooms.length, color: "text-purple-400", bg: "bg-purple-500/10" },
        ].map((s, i) => (
          <Card key={i}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-2xl font-black ${s.color} mt-1`}>{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <Users className={`w-5 h-5 ${s.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          {isLoading
            ? <div className="h-48 flex items-center justify-center text-muted-foreground">جاري التحميل...</div>
            : <DataTable columns={columns} data={mockRooms} />
          }
        </CardContent>
      </Card>

      {/* Create Room Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent onClose={() => setShowCreate(false)} className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">إنشاء غرفة جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white">اسم الغرفة</label>
              <Input
                value={newRoom.name}
                onChange={(e) => setNewRoom(r => ({ ...r, name: e.target.value }))}
                placeholder="أدخل اسم الغرفة..."
                className="bg-black/30 h-10"
                dir="rtl"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-white">التصنيف</label>
              <select
                value={newRoom.category}
                onChange={(e) => setNewRoom(r => ({ ...r, category: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-white/10 bg-black/30 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary"
                dir="rtl"
              >
                {ROOM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-white">ثيم الغرفة</label>
              <div className="grid grid-cols-4 gap-2">
                {ROOM_THEMES.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => setNewRoom(r => ({ ...r, theme: theme.id }))}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                      newRoom.theme === theme.id
                        ? "border-primary bg-primary/10"
                        : "border-white/10 bg-white/5 hover:border-white/20"
                    }`}
                  >
                    <span className="text-2xl">{theme.emoji}</span>
                    <span className="text-[10px] font-semibold text-muted-foreground">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-white">عدد المقاعد</label>
              <div className="flex gap-2">
                {[4, 6, 8, 12].map(n => (
                  <button
                    key={n}
                    onClick={() => setNewRoom(r => ({ ...r, maxSeats: n }))}
                    className={`flex-1 py-2 rounded-xl border text-sm font-bold transition-all ${
                      newRoom.maxSeats === n
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-white/10 text-muted-foreground hover:border-white/20"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-2 justify-start">
            <Button
              className="bg-primary hover:bg-primary/90 gap-2"
              disabled={!newRoom.name}
              onClick={() => {
                setShowCreate(false);
                setNewRoom({ name: "", category: "عام", theme: "galaxy", maxSeats: 8 });
              }}
            >
              <Plus className="w-4 h-4" /> إنشاء الغرفة
            </Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>إلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
