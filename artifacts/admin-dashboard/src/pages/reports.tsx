import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { useAdminGetReports, useResolveReport, Report } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { ShieldAlert, Check } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

export default function ReportsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetReports();
  const resolveMutation = useResolveReport();

  const handleResolve = async (id: string, action: 'dismiss' | 'warn' | 'ban') => {
    try {
      await resolveMutation.mutateAsync({
        reportId: id,
        data: { action }
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reports'] });
    } catch (e) {
      console.error(e);
    }
  };

  const mockReports: Report[] = data?.reports || [
    { 
      id: "r1", 
      reporter: { id: "1", displayName: "John", gender: "male", country: "US", vipLevel: "none", role: "user" },
      reported: { id: "2", displayName: "Scammer123", gender: "male", country: "RU", vipLevel: "none", role: "user" },
      reason: "fake_profile",
      description: "Uses fake photos",
      status: "pending",
      createdAt: new Date().toISOString()
    }
  ];

  const columns: ColumnDef<Report>[] = [
    {
      accessorKey: "reported.displayName",
      header: "Reported User",
      cell: ({ row }) => <span className="text-white font-medium">{row.original.reported.displayName}</span>
    },
    {
      accessorKey: "reporter.displayName",
      header: "Reported By",
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.reporter.displayName}</span>
    },
    {
      accessorKey: "reason",
      header: "Reason",
      cell: ({ row }) => (
        <span className="px-2.5 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-lg text-xs uppercase tracking-wider">
          {row.original.reason.replace('_', ' ')}
        </span>
      )
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        row.original.status === 'pending' ? 
          <span className="text-amber-400 flex items-center gap-1.5"><div className="w-2 h-2 bg-amber-400 rounded-full"/> Pending</span> : 
          <span className="text-emerald-400 flex items-center gap-1.5"><div className="w-2 h-2 bg-emerald-400 rounded-full"/> Resolved</span>
      )
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => format(new Date(row.original.createdAt!), "MMM d, yyyy")
    },
    {
      id: "actions",
      cell: ({ row }) => {
        if (row.original.status !== 'pending') return <span className="text-muted-foreground text-sm">Resolved</span>;
        
        return (
          <div className="flex gap-2 justify-end">
            <Button size="sm" variant="outline" className="border-white/10" onClick={() => handleResolve(row.original.id, 'dismiss')}>
              Dismiss
            </Button>
            <Button size="sm" variant="destructive" onClick={() => handleResolve(row.original.id, 'ban')}>
              Ban User
            </Button>
          </div>
        )
      }
    }
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-rose-500/10 rounded-2xl">
          <ShieldAlert className="w-8 h-8 text-rose-500" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Content Moderation</h1>
          <p className="text-muted-foreground mt-1">Review user reports and take action to keep the community safe.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">Loading...</div>
          ) : (
            <DataTable columns={columns} data={mockReports} />
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
