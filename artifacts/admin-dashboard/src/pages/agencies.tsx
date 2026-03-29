import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { useAdminGetAgencies, Agency } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Building2, Users, Coins } from "lucide-react";

export default function AgenciesPage() {
  const { data } = useAdminGetAgencies();

  const mockAgencies: Agency[] = data?.agencies || [
    { id: "1", name: "وكالة النجوم", owner: { id: "1", displayName: "فيصل العمر", gender: "male", country: "SA", vipLevel: "gold", role: "user" }, memberCount: 45, totalGiftsEarned: 150000, commissionRate: 15, isActive: true, createdAt: new Date().toISOString() },
    { id: "2", name: "وكالة الريادة", owner: { id: "2", displayName: "سارة المطيري", gender: "female", country: "AE", vipLevel: "platinum", role: "user" }, memberCount: 28, totalGiftsEarned: 89000, commissionRate: 12, isActive: true, createdAt: new Date(Date.now() - 86400000 * 30).toISOString() },
    { id: "3", name: "وكالة الفنون", owner: { id: "3", displayName: "محمد الأحمد", gender: "male", country: "KW", vipLevel: "none", role: "user" }, memberCount: 12, totalGiftsEarned: 35000, commissionRate: 10, isActive: false, createdAt: new Date(Date.now() - 86400000 * 90).toISOString() },
  ];

  const columns: ColumnDef<Agency>[] = [
    {
      accessorKey: "name",
      header: "اسم الوكالة",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-blue-400" />
          </div>
          <span className="font-bold text-white">{row.original.name}</span>
        </div>
      )
    },
    { accessorKey: "owner.displayName", header: "المالك" },
    {
      accessorKey: "memberCount",
      header: "الأعضاء",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="font-mono text-white">{row.original.memberCount}</span>
        </div>
      )
    },
    {
      accessorKey: "totalGiftsEarned",
      header: "الكوينز المكتسبة",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Coins className="w-4 h-4 text-yellow-400" />
          <span className="font-mono text-yellow-400">{row.original.totalGiftsEarned.toLocaleString("ar")}</span>
        </div>
      )
    },
    {
      accessorKey: "commissionRate",
      header: "العمولة",
      cell: ({ row }) => (
        <span className="font-bold text-primary">{row.original.commissionRate}%</span>
      )
    },
    {
      accessorKey: "isActive",
      header: "الحالة",
      cell: ({ row }) => row.original.isActive
        ? <span className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium"><span className="w-2 h-2 rounded-full bg-emerald-400" /> نشطة</span>
        : <span className="flex items-center gap-1.5 text-muted-foreground text-sm"><span className="w-2 h-2 rounded-full bg-muted-foreground" /> معطلة</span>
    }
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4">
        <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
          <Building2 className="w-7 h-7 text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">إدارة الوكالات</h1>
          <p className="text-muted-foreground text-sm mt-0.5">الوكالات الشريكة وشبكات المواهب</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-5">
          <DataTable columns={columns} data={mockAgencies} />
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
