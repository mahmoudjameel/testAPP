import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAdminGetUsers, useBanUser, useUnbanUser, UserProfile } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Search, Ban, CheckCircle, Shield, Users } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useQueryClient } from "@tanstack/react-query";

const VIP_LABELS: Record<string, string> = {
  gold: "ذهبي",
  silver: "فضي",
  bronze: "برونزي",
  platinum: "بلاتيني",
  none: "عادي",
};

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [banUserId, setBanUserId] = useState<string | null>(null);
  const [banReason, setBanReason] = useState("");
  
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetUsers({ search });
  const banMutation = useBanUser();
  const unbanMutation = useUnbanUser();

  const handleBan = async () => {
    if (!banUserId) return;
    try {
      await banMutation.mutateAsync({ userId: banUserId, data: { reason: banReason } });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setBanUserId(null);
      setBanReason("");
    } catch {}
  };

  const handleUnban = async (userId: string) => {
    try {
      await unbanMutation.mutateAsync({ userId });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    } catch {}
  };

  const mockUsers: UserProfile[] = data?.users || [
    { id: "1", displayName: "أحمد السعيد", gender: "male", country: "السعودية", vipLevel: "gold", role: "user", isBanned: false, createdAt: new Date().toISOString() },
    { id: "2", displayName: "سارة المحمد", gender: "female", country: "الإمارات", vipLevel: "platinum", role: "user", isBanned: false, createdAt: new Date().toISOString() },
    { id: "3", displayName: "خالد النمر", gender: "male", country: "الكويت", vipLevel: "none", role: "user", isBanned: true, createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: "4", displayName: "نور الهاشمي", gender: "female", country: "البحرين", vipLevel: "gold", role: "user", isBanned: false, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: "5", displayName: "ريم العتيبي", gender: "female", country: "قطر", vipLevel: "none", role: "user", isBanned: false, createdAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  ];

  const columns: ColumnDef<UserProfile>[] = [
    {
      accessorKey: "displayName",
      header: "المستخدم",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center font-bold text-primary text-sm border border-primary/20">
            {row.original.displayName.charAt(0)}
          </div>
          <div>
            <div className="font-semibold text-white flex items-center gap-1.5">
              {row.original.displayName}
              {row.original.vipLevel !== 'none' && <Shield className="w-3 h-3 text-yellow-500" />}
            </div>
            <div className="text-xs text-muted-foreground">{row.original.gender === "male" ? "ذكر" : "أنثى"}</div>
          </div>
        </div>
      ),
    },
    { accessorKey: "country", header: "الدولة" },
    {
      accessorKey: "vipLevel",
      header: "VIP",
      cell: ({ row }) => {
        const v = row.original.vipLevel;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold
            ${v === 'gold' || v === 'platinum' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 
              v === 'silver' ? 'bg-slate-300/20 text-slate-300 border border-slate-300/30' :
              'bg-white/5 text-muted-foreground border border-white/10'}`}>
            {VIP_LABELS[v] || v}
          </span>
        );
      }
    },
    {
      accessorKey: "isBanned",
      header: "الحالة",
      cell: ({ row }) => (
        row.original.isBanned
          ? <span className="flex items-center gap-1.5 text-destructive text-sm font-medium"><span className="w-2 h-2 rounded-full bg-destructive animate-pulse" /> محظور</span>
          : <span className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium"><span className="w-2 h-2 rounded-full bg-emerald-400" /> نشط</span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "تاريخ التسجيل",
      cell: ({ row }) => row.original.createdAt
        ? format(new Date(row.original.createdAt), "d MMM yyyy", { locale: ar })
        : "—",
    },
    {
      id: "actions",
      header: "الإجراءات",
      cell: ({ row }) => {
        const user = row.original;
        return user.isBanned ? (
          <Button size="sm" variant="outline" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 text-xs" onClick={() => handleUnban(user.id)}>
            <CheckCircle className="w-3.5 h-3.5 ml-1.5" /> رفع الحظر
          </Button>
        ) : (
          <Button size="sm" variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10 text-xs" onClick={() => setBanUserId(user.id)}>
            <Ban className="w-3.5 h-3.5 ml-1.5" /> حظر
          </Button>
        );
      },
    },
  ];

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
            <Users className="w-7 h-7 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">إدارة المستخدمين</h1>
            <p className="text-muted-foreground text-sm mt-0.5">إدارة الحسابات والصلاحيات</p>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">
            <div className="relative w-full sm:w-80">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="البحث باسم المستخدم..." 
                className="pr-9 bg-black/20 h-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                dir="rtl"
              />
            </div>
            <div className="flex gap-2">
              <select className="h-10 px-3 rounded-xl border border-white/10 bg-black/20 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary" dir="rtl">
                <option value="all">كل المستخدمين</option>
                <option value="active">نشط</option>
                <option value="banned">محظور</option>
                <option value="vip">VIP فقط</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground">جاري التحميل...</div>
          ) : (
            <DataTable columns={columns} data={mockUsers} />
          )}
        </CardContent>
      </Card>

      <Dialog open={!!banUserId} onOpenChange={(open) => !open && setBanUserId(null)}>
        <DialogContent onClose={() => setBanUserId(null)} dir="rtl">
          <DialogHeader>
            <DialogTitle>حظر مستخدم</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">سيتم حظر هذا المستخدم فوراً ولن يتمكن من الوصول إلى التطبيق.</p>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white">سبب الحظر</label>
              <Input 
                value={banReason} 
                onChange={(e) => setBanReason(e.target.value)} 
                placeholder="انتهاك الشروط..."
                className="bg-black/30"
                dir="rtl"
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2 justify-start">
            <Button variant="destructive" onClick={handleBan} disabled={banMutation.isPending || !banReason}>
              تأكيد الحظر
            </Button>
            <Button variant="ghost" onClick={() => setBanUserId(null)}>إلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
