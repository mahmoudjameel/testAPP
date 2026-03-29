import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { useAdminGetRooms, useAdminCloseRoom, Room } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Mic2, XCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function RoomsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetRooms();
  const closeMutation = useAdminCloseRoom();

  const handleClose = async (id: string) => {
    try {
      await closeMutation.mutateAsync({ roomId: id });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/rooms'] });
    } catch (e) {
      console.error(e);
    }
  };

  const mockRooms: Room[] = data?.rooms || [
    { id: "1", name: "Chill Vibes", owner: { id: "1", displayName: "Host1", gender: "male", country: "US", vipLevel: "none", role: "user" }, listenerCount: 45, isLive: true, createdAt: new Date().toISOString() }
  ];

  const columns: ColumnDef<Room>[] = [
    {
      accessorKey: "name",
      header: "Room Name",
      cell: ({ row }) => <span className="text-white font-medium">{row.original.name}</span>
    },
    {
      accessorKey: "owner.displayName",
      header: "Host",
    },
    {
      accessorKey: "listenerCount",
      header: "Listeners",
      cell: ({ row }) => <span className="font-mono bg-white/5 px-2 py-1 rounded text-primary">{row.original.listenerCount}</span>
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button size="sm" variant="destructive" onClick={() => handleClose(row.original.id)}>
            <XCircle className="w-4 h-4 mr-2" /> Force Close
          </Button>
        </div>
      )
    }
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-purple-500/10 rounded-2xl">
          <Mic2 className="w-8 h-8 text-purple-500" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Active Voice Rooms</h1>
          <p className="text-muted-foreground mt-1">Monitor and manage live audio rooms.</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-6">
          <DataTable columns={columns} data={mockRooms} />
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
