import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { useAdminGetLivestreams, useEndLivestream, Livestream } from "@workspace/api-client-react";
import { ColumnDef } from "@tanstack/react-table";
import { Video, StopCircle, Eye, Gift } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function LivestreamsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminGetLivestreams();
  const endMutation = useEndLivestream();

  const handleEnd = async (id: string) => {
    try {
      await endMutation.mutateAsync({ streamId: id });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/livestreams'] });
    } catch {}
  };

  const mockStreams: Livestream[] = data?.streams || [
    { id: "1", title: "بث موسيقي مباشر 🎵", streamer: { id: "1", displayName: "ليلى الموسيقية", gender: "female", country: "SA", vipLevel: "gold", role: "user" }, viewerCount: 2400, giftsReceived: 15000, isLive: true },
    { id: "2", title: "نقاش حواري مع الجمهور", streamer: { id: "2", displayName: "خالد المبدع", gender: "male", country: "AE", vipLevel: "none", role: "user" }, viewerCount: 850, giftsReceived: 3200, isLive: true },
    { id: "3", title: "برنامج طبخ مباشر 🍳", streamer: { id: "3", displayName: "نور الطبخ", gender: "female", country: "KW", vipLevel: "none", role: "user" }, viewerCount: 320, giftsReceived: 1800, isLive: false },
  ];

  const columns: ColumnDef<Livestream>[] = [
    {
      accessorKey: "title",
      header: "عنوان البث",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${row.original.isLive ? "bg-rose-400 animate-pulse" : "bg-muted-foreground"}`} />
          <span className="text-white font-semibold">{row.original.title}</span>
        </div>
      )
    },
    { accessorKey: "streamer.displayName", header: "البث" },
    {
      accessorKey: "viewerCount",
      header: "المشاهدون",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Eye className="w-4 h-4 text-emerald-400" />
          <span className="font-mono text-emerald-400">{row.original.viewerCount.toLocaleString("ar")}</span>
        </div>
      )
    },
    {
      accessorKey: "giftsReceived",
      header: "الهدايا (كوينز)",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Gift className="w-4 h-4 text-yellow-400" />
          <span className="font-mono text-yellow-400">{row.original.giftsReceived.toLocaleString("ar")}</span>
        </div>
      )
    },
    {
      accessorKey: "isLive",
      header: "الحالة",
      cell: ({ row }) => row.original.isLive
        ? <span className="flex items-center gap-1.5 text-rose-400 text-sm font-medium"><span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" /> مباشر</span>
        : <span className="flex items-center gap-1.5 text-muted-foreground text-sm"><span className="w-2 h-2 rounded-full bg-muted-foreground" /> منتهي</span>
    },
    {
      id: "actions",
      header: "الإجراءات",
      cell: ({ row }) => row.original.isLive ? (
        <Button size="sm" variant="destructive" onClick={() => handleEnd(row.original.id)} className="text-xs">
          <StopCircle className="w-3.5 h-3.5 ml-1.5" /> إيقاف
        </Button>
      ) : null
    }
  ];

  return (
    <AdminLayout>
      <div className="flex items-center gap-4">
        <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20">
          <Video className="w-7 h-7 text-rose-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">البث المباشر</h1>
          <p className="text-muted-foreground text-sm mt-0.5">مراقبة البثوث المباشرة النشطة</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: "بثوث نشطة", value: mockStreams.filter(s => s.isLive).length, color: "text-rose-400" },
          { label: "إجمالي المشاهدين", value: mockStreams.reduce((s, r) => s + r.viewerCount, 0).toLocaleString("ar"), color: "text-emerald-400" },
          { label: "كوينز الهدايا", value: mockStreams.reduce((s, r) => s + r.giftsReceived, 0).toLocaleString("ar"), color: "text-yellow-400" },
        ].map((s, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-2xl font-black ${s.color} mt-1`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          {isLoading
            ? <div className="h-48 flex items-center justify-center text-muted-foreground">جاري التحميل...</div>
            : <DataTable columns={columns} data={mockStreams} />
          }
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
