import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAdminGetUsers, useBanUser, useUnbanUser, UserProfile } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Search, Ban, CheckCircle, MoreHorizontal, Shield } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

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
      await banMutation.mutateAsync({
        userId: banUserId,
        data: { reason: banReason }
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setBanUserId(null);
      setBanReason("");
    } catch (e) {
      console.error("Failed to ban", e);
    }
  };

  const handleUnban = async (userId: string) => {
    try {
      await unbanMutation.mutateAsync({ userId });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    } catch (e) {
      console.error("Failed to unban", e);
    }
  };

  // Mock data fallback if API is not fully seeded
  const mockUsers: UserProfile[] = data?.users || [
    { id: "1", displayName: "Alex Johnson", gender: "male", country: "USA", vipLevel: "gold", role: "user", isBanned: false, createdAt: new Date().toISOString() },
    { id: "2", displayName: "Sarah Smith", gender: "female", country: "UK", vipLevel: "none", role: "user", isBanned: true, createdAt: new Date().toISOString() },
  ];

  const columns: ColumnDef<UserProfile>[] = [
    {
      accessorKey: "displayName",
      header: "User",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-primary">
            {row.original.displayName.charAt(0)}
          </div>
          <div>
            <div className="font-medium text-white flex items-center gap-2">
              {row.original.displayName}
              {row.original.vipLevel !== 'none' && <Shield className="w-3 h-3 text-yellow-500" />}
            </div>
            <div className="text-xs text-muted-foreground">{row.original.id.substring(0,8)}...</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "country",
      header: "Country",
    },
    {
      accessorKey: "vipLevel",
      header: "VIP Status",
      cell: ({ row }) => {
        const v = row.original.vipLevel;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider
            ${v === 'gold' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : 
              v === 'silver' ? 'bg-slate-300/20 text-slate-300 border border-slate-300/30' :
              v === 'bronze' ? 'bg-amber-600/20 text-amber-500 border border-amber-600/30' :
              'bg-white/5 text-muted-foreground'}`}>
            {v}
          </span>
        );
      }
    },
    {
      accessorKey: "isBanned",
      header: "Status",
      cell: ({ row }) => (
        row.original.isBanned ? 
          <span className="flex items-center gap-1.5 text-destructive text-sm"><span className="w-2 h-2 rounded-full bg-destructive animate-pulse" /> Banned</span> : 
          <span className="flex items-center gap-1.5 text-emerald-400 text-sm"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Active</span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Joined",
      cell: ({ row }) => format(new Date(row.original.createdAt!), "MMM d, yyyy"),
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex justify-end">
            {user.isBanned ? (
              <Button size="sm" variant="outline" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10" onClick={() => handleUnban(user.id)}>
                <CheckCircle className="w-4 h-4 mr-2" /> Unban
              </Button>
            ) : (
              <Button size="sm" variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => setBanUserId(user.id)}>
                <Ban className="w-4 h-4 mr-2" /> Ban User
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Users Management</h1>
          <p className="text-muted-foreground mt-1">Manage user accounts, ban violating users, and view profiles.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search users by name..." 
                className="pl-9 bg-black/20"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <select className="h-11 px-3 rounded-xl border border-white/10 bg-black/20 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="banned">Banned</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">Loading users...</div>
          ) : (
            <DataTable columns={columns} data={mockUsers} />
          )}
        </CardContent>
      </Card>

      <Dialog open={!!banUserId} onOpenChange={(open) => !open && setBanUserId(null)}>
        <DialogContent onClose={() => setBanUserId(null)}>
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">Are you sure you want to ban this user? They will immediately lose access to the app.</p>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white">Reason for ban</label>
              <Input 
                value={banReason} 
                onChange={(e) => setBanReason(e.target.value)} 
                placeholder="Violation of terms..."
                className="bg-black/30"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setBanUserId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleBan} disabled={banMutation.isPending || !banReason}>
              Confirm Ban
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
