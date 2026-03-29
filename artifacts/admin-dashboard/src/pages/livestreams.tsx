import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { useAdminGetLivestreams, useEndLivestream, Livestream } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Video, StopCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function LivestreamsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetLivestreams();
  const endMutation = useEndLivestream();

  const handleEnd = async (id: string) => {
    try {
      await endMutation.mutateAsync({ streamId: id });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/livestreams'] });
    } catch (e) {
      console.error(e);
    }
  };

  const mockStreams: Livestream[] = data?.streams || [
    { id: "1", title: "Gaming Stream", streamer: { id: "1", displayName: "GamerPro", gender: "male", country: "US", vipLevel: "none", role: "user" }, viewerCount: 1200, giftsReceived: 5000, isLive: true }
  ];

  const columns: ColumnDef<Livestream>[] = [
    {
      accessorKey: "title",
      header: "Stream Title",
      cell: ({ row }) => <span className="text-white font-medium">{row.original.title}</span>
    },
    {
      accessorKey: "streamer.displayName",
      header: "Streamer",
    },
    {
      accessorKey: "viewerCount",
      header: "Viewers",
      cell: ({ row }) => <span className="font-mono text-emerald-400">{row.original.viewerCount}</span>
    },
    {
      accessorKey: "giftsReceived",
      header: "Gifts (Coins)",
      cell: ({ row }) => <span className="font-mono text-yellow-500">{row.original.giftsReceived}</span>
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button size="sm" variant="destructive" onClick={() => handleEnd(row.original.id)}>
            <StopCircle className="w-4 h-4 mr-2" /> End Stream
          </Button>
        </div>
      )
    }
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-rose-500/10 rounded-2xl">
          <Video className="w-8 h-8 text-rose-500" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Live Streams</h1>
          <p className="text-muted-foreground mt-1">Monitor active video broadcasts.</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-6">
          <DataTable columns={columns} data={mockStreams} />
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
