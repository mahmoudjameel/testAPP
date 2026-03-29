import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { useAdminGetAgencies, Agency } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Building2 } from "lucide-react";
import { format } from "date-fns";

export default function AgenciesPage() {
  const { data } = useAdminGetAgencies();

  const mockAgencies: Agency[] = data?.agencies || [
    { id: "1", name: "Star Talent Agency", owner: { id: "1", displayName: "Boss", gender: "male", country: "US", vipLevel: "none", role: "user" }, memberCount: 45, totalGiftsEarned: 150000, commissionRate: 15, isActive: true, createdAt: new Date().toISOString() }
  ];

  const columns: ColumnDef<Agency>[] = [
    {
      accessorKey: "name",
      header: "Agency Name",
      cell: ({ row }) => <span className="font-bold text-white">{row.original.name}</span>
    },
    {
      accessorKey: "owner.displayName",
      header: "Owner",
    },
    {
      accessorKey: "memberCount",
      header: "Members",
    },
    {
      accessorKey: "totalGiftsEarned",
      header: "Total Earnings",
      cell: ({ row }) => <span className="text-yellow-500 font-mono">{row.original.totalGiftsEarned}</span>
    },
    {
      accessorKey: "commissionRate",
      header: "Commission",
      cell: ({ row }) => `${row.original.commissionRate}%`
    }
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-blue-500/10 rounded-2xl">
          <Building2 className="w-8 h-8 text-blue-500" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Agency Management</h1>
          <p className="text-muted-foreground mt-1">Partner agencies and talent networks.</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-6">
          <DataTable columns={columns} data={mockAgencies} />
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
